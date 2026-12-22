/**
 * One friend game (ADR 0017): it holds the real `GameSession`, applies the moves two players send,
 * and shows each of them only their own seat's snapshot (snapshot.ts).
 *
 * The object sleeps between messages (WebSocket hibernation) and may be evicted at any time, so
 * memory is only a cache: `session` is rebuilt from storage by replaying the saved actions. Storage
 * is the synchronous key-value API, which has two effects this class relies on:
 *
 * - A message is handled without a pause once the cards are loaded, so two never interleave.
 * - A write comes before the sends that tell of it, and the runtime holds those sends until the
 *   write is safe. No player ever sees a move the room could forget.
 *
 * Secret until the game is over: `setup.entropy`, the session, its record and any state hash. They are
 * never sent, and nothing about a failure is logged but that there was one.
 */
import { DurableObject } from 'cloudflare:workers';
import {
  deckIssues,
  ENGINE_VERSION,
  type Action,
  type CardLookup,
  type DeckSpec,
  type GameSetup,
  type PlayerId,
} from '@optcg/engine';
import { GameSession, type SessionRecord } from '../../app/src/session/index.ts';
import { ready } from './cards.ts';
import { readGameMessage } from './game-message.ts';
import type { Env } from './index.ts';
import type { ChallengeFormat, GameClientMsg, GameServerMsg, RefusalCode } from './protocol.ts';
import { refusal } from './refusals.ts';
import { snapshotFor } from './snapshot.ts';

/** What `GroupRoom` posts to `/init` when a challenge is accepted. */
export interface RoomInit {
  seats: Record<PlayerId, { token: string; name: string }>;
  /** The group's hash. */
  group: string;
  format: ChallengeFormat;
}

/**
 * An applied act: a resend repeats all of it. The actions of one move share the id, so the id alone would
 * take the second of them for a resend. A rewind (Task 4) must drop those at or after the point it
 * goes back to, since `at` counts from there again.
 */
interface AppliedIntent {
  id: string;
  at: number;
  /** As the client sent it: something else under the same id and `at` is not a resend. */
  action: Action;
}

/** The storage keys. `decks` exists only until the game starts; the keys after it only from then. */
interface Stored extends RoomInit {
  createdAt: number;
  decks: Partial<Record<PlayerId, DeckSpec>>;
  setup: Omit<GameSetup, 'cards'>;
  /** The engine, cards and scripts the game was started under. */
  versions: SessionRecord['versions'];
  actions: readonly Action[];
  /** Indexes in `actions` that were automatic answers. */
  auto: readonly number[];
  rewinds: SessionRecord['rewinds'];
  intents: Record<PlayerId, AppliedIntent[]>;
}

/** Applied acts remembered per seat, to know a resend. */
const INTENTS_KEPT = 50;
const HUMANS = { p1: 'human', p2: 'human' } as const;
const SEATS = ['p1', 'p2'] as const;

type Message<T extends GameClientMsg['t']> = Extract<GameClientMsg, { t: T }>;

/** 128 bits for `GameSetup.entropy`, as it wants them. */
const newEntropy = (): string =>
  [...crypto.getRandomValues(new Uint8Array(16))]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

/**
 * The public way into a game: a WebSocket to the room `id`, which must be an id this server made
 * (`env.GAME.newUniqueId()`). The request is sent on under a path of our own, so nothing outside the
 * Worker can reach the room's `/init`.
 */
export async function openGame(env: Env, id: string, request: Request): Promise<Response> {
  if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket')
    return new Response('Expected a WebSocket', { status: 426 });
  let room: DurableObjectId;
  try {
    room = env.GAME.idFromString(id);
  } catch {
    return new Response('Not found', { status: 404 });
  }
  return env.GAME.get(room).fetch(new Request('https://game/socket', request));
}

export class GameRoom extends DurableObject<Env> {
  /** The game, while this instance lives. Read it through `game()`. */
  private session: GameSession | undefined;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    // Answered by the runtime: a client can check its connection without waking the room.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  /** From inside the Worker only: `POST /init` (GroupRoom) and `/socket` (`openGame`). */
  override async fetch(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/init' && request.method === 'POST')
      return this.init((await request.json()) as RoomInit);
    if (pathname === '/socket' && this.read('seats')) {
      const { 0: client, 1: server } = new WebSocketPair();
      this.ctx.acceptWebSocket(server);
      return new Response(null, { status: 101, webSocket: client });
    }
    return new Response('Not found', { status: 404 });
  }

  override async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const msg = readGameMessage(raw);
    if (msg === null) return;
    if (typeof msg === 'string') return this.refuse(ws, msg);
    const lookup = await ready;
    try {
      this.receive(ws, msg, lookup);
    } catch {
      // Memory may be ahead of storage: forget it, and let the client come back to what was saved.
      // The error itself may name hidden cards.
      this.session = undefined;
      console.error('GameRoom: a message failed');
      ws.close(1011, 'Try again');
    }
  }

  private receive(ws: WebSocket, msg: GameClientMsg, lookup: CardLookup): void {
    if (msg.t === 'hello') return this.hello(ws, msg, lookup);
    const seat = seatOf(ws);
    if (!seat) return this.refuse(ws, 'not-a-player');
    switch (msg.t) {
      case 'deck':
        return this.deck(ws, seat, msg, lookup);
      case 'act':
        return this.act(ws, seat, msg, lookup);
      default:
        // Rewind, ending, rematch and saving: Task 4.
        return;
    }
  }

  // -------------------------------------------------------------------------------------------
  // Messages
  // -------------------------------------------------------------------------------------------

  private init(init: RoomInit): Response {
    if (this.read('seats')) return new Response('Already made', { status: 409 });
    const { seats, group, format } = init;
    this.write({ seats, group, format, createdAt: Date.now() });
    return new Response(null, { status: 204 });
  }

  private hello(ws: WebSocket, { token, stamp }: Message<'hello'>, lookup: CardLookup): void {
    const seats = this.read('seats');
    const seat = SEATS.find((p) => seats?.[p].token === token);
    if (!seat) return this.refuse(ws, 'not-a-player');
    if (stamp.engine !== ENGINE_VERSION || stamp.data !== this.env.DATA_VERSION)
      return this.refuse(ws, 'update-required');
    ws.serializeAttachment({ seat });
    // Before both decks are in there is nothing to show yet.
    if (this.read('setup')) this.show(ws, seat, lookup);
  }

  private deck(
    ws: WebSocket,
    seat: PlayerId,
    { deck, pool }: Message<'deck'>,
    lookup: CardLookup,
  ): void {
    if (this.read('setup')) return this.show(ws, seat, lookup);
    const format = this.read('format')!;
    const opened = format === 'sealed' ? pool : undefined;
    if (deckIssues(deck, lookup, format, undefined, opened).length > 0)
      return this.refuse(ws, 'bad-deck');
    const decks = { ...this.read('decks'), [seat]: deck };
    if (decks.p1 && decks.p2) this.start({ p1: decks.p1, p2: decks.p2 }, format, lookup);
    else this.write({ decks });
  }

  private start(
    decks: Record<PlayerId, DeckSpec>,
    format: ChallengeFormat,
    lookup: CardLookup,
  ): void {
    const setup: Stored['setup'] = {
      // Unused beside `entropy`, which every random draw comes from; a setup must have one.
      seed: crypto.getRandomValues(new Uint32Array(1))[0]!,
      entropy: newEntropy(),
      decks,
      ...(format === 'sealed' ? { format } : {}),
    };
    const session = new GameSession(lookup, { setup }, HUMANS);
    this.session = session;
    answerForced(session);
    this.save(session, {
      setup,
      versions: session.versions,
      rewinds: [],
      intents: { p1: [], p2: [] },
    });
    this.ctx.storage.kv.delete('decks');
    this.showAll(session);
  }

  private act(
    ws: WebSocket,
    seat: PlayerId,
    { action, intentId, at }: Message<'act'>,
    lookup: CardLookup,
  ): void {
    if (!this.read('setup')) return this.refuse(ws, 'not-your-decision');
    const session = this.game(lookup);
    if (!session) return this.refuse(ws, 'over');
    const intents = this.read('intents')!;
    // First of all: a resend of an applied act has an old `at`, and may have ended the game.
    // Anything else under that id and `at` goes on, and is stale.
    const applied = intents[seat].find((x) => x.id === intentId && x.at === at);
    if (applied && sameAction(applied.action, action)) return this.show(ws, seat, lookup);
    const decider = session.decider();
    if (!decider) return this.refuse(ws, 'over');
    if (at !== session.actionCount) {
      this.refuse(ws, 'stale');
      return this.show(ws, seat, lookup);
    }
    // Either player may concede at any time; the engine allows it.
    if (seat !== decider && action.type !== 'concede') return this.refuse(ws, 'not-your-decision');
    if (!session.apply(seat, action, intentId).ok) {
      // Nothing changed either way, but a move this seat was offered should have worked.
      if (session.view(seat).actions.some((a) => sameAction(a, action)))
        console.error('GameRoom: the engine failed on a move it offered');
      return this.refuse(ws, 'illegal');
    }
    answerForced(session);
    this.save(session, {
      intents: {
        ...intents,
        [seat]: [...intents[seat], { id: intentId, at, action }].slice(-INTENTS_KEPT),
      },
    });
    this.showAll(session);
  }

  // -------------------------------------------------------------------------------------------
  // The game
  // -------------------------------------------------------------------------------------------

  /**
   * The running game, rebuilt from storage after a sleep. Null when this build cannot play it on:
   * its versions are not the ones it was started under, or it does not replay (Task 4 ends such a
   * game with its reason). A failed storage read is not that: it throws, and the client can retry.
   */
  private game(lookup: CardLookup): GameSession | null {
    if (this.session) return this.session;
    const versions = this.read('versions')!;
    const setup = this.read('setup')!;
    const actions = [...this.read('actions')!];
    const rewinds = this.read('rewinds')!;
    const auto = [...this.read('auto')!];
    if (versions.engine !== ENGINE_VERSION) return null;
    try {
      // The start alone gives the cards and scripts versions. They come first: under other scripts a
      // saved move may no longer apply, or may do something else.
      const { cards, scripts } = new GameSession(lookup, { setup }, HUMANS).versions;
      if (cards !== versions.cards || scripts !== versions.scripts) return null;
      this.session = GameSession.fromRecord(lookup, {
        versions,
        start: { setup },
        actions,
        snapshots: [],
        seats: HUMANS,
        rewinds,
        auto,
      });
      return this.session;
    } catch {
      console.error('GameRoom: a saved game does not replay');
      return null;
    }
  }

  /** Save the game's moves, and whatever changed with them, in one transaction. */
  private save(session: GameSession, also: Partial<Stored>): void {
    this.write({ ...also, actions: session.actionsSince(0), auto: session.autoSkipped });
  }

  // -------------------------------------------------------------------------------------------
  // Storage and sockets
  // -------------------------------------------------------------------------------------------

  private read<K extends keyof Stored>(key: K): Stored[K] | undefined {
    return this.ctx.storage.kv.get<Stored[K]>(key);
  }

  private write(values: Partial<Stored>): void {
    this.ctx.storage.transactionSync(() => {
      for (const [key, value] of Object.entries(values)) this.ctx.storage.kv.put(key, value);
    });
  }

  private refuse(ws: WebSocket, code: RefusalCode): void {
    send(ws, refusal(code));
  }

  /** The state, to one socket of `seat`. */
  private show(ws: WebSocket, seat: PlayerId, lookup: CardLookup): void {
    const session = this.game(lookup);
    if (session) send(ws, this.stateOf(session, seat));
    else this.refuse(ws, 'over');
  }

  /** Each connected seat's own state, to every device it has open. */
  private showAll(session: GameSession): void {
    const sockets = this.ctx.getWebSockets();
    for (const seat of SEATS) {
      const mine = sockets.filter((ws) => seatOf(ws) === seat);
      if (mine.length === 0) continue;
      const text = JSON.stringify(this.stateOf(session, seat));
      for (const ws of mine) sendText(ws, text);
    }
  }

  private stateOf(session: GameSession, seat: PlayerId): GameServerMsg {
    const { p1, p2 } = this.read('seats')!;
    const names = { p1: p1.name, p2: p2.name };
    return { t: 'state', seat, snapshot: snapshotFor(session, seat, names) };
  }
}

/**
 * Give every automatic answer the game is waiting for, as hotseat does: `true` says another person is
 * watching, so the engine skips only a window whose one answer follows from what both can see. A
 * Counter window with cards in hand, or a damage decision, is always asked, even with nothing to
 * choose: skipping it would tell the other player so.
 */
function answerForced(session: GameSession): void {
  while (session.autoSkip(true));
}

/** The same move, whatever the order of its fields. Who and which intent are not part of it. */
function sameAction(a: Action, b: Action): boolean {
  const key = ({ player: _p, intentId: _i, ...move }: Action): string =>
    JSON.stringify(move, (_k, v: unknown) =>
      v !== null && typeof v === 'object' && !Array.isArray(v)
        ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => (x < y ? -1 : 1)))
        : v,
    );
  return key(a) === key(b);
}

/** The seat a socket proved with its token, kept on the socket through hibernation. */
const seatOf = (ws: WebSocket): PlayerId | null =>
  (ws.deserializeAttachment() as { seat: PlayerId } | null)?.seat ?? null;

const send = (ws: WebSocket, msg: GameServerMsg): void => sendText(ws, JSON.stringify(msg));

function sendText(ws: WebSocket, text: string): void {
  try {
    ws.send(text);
  } catch {
    // It closed meanwhile. The player gets the state again when they come back.
  }
}
