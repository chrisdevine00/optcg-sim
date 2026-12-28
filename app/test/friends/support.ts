/**
 * Test support: a friend game without a network. The game is a real server session (with `entropy`), its
 * snapshots are the server's own, and `Room` answers the clients as `GameRoom` does.
 */
import {
  deckIssues,
  ENGINE_VERSION,
  nextInt,
  seedRng,
  type Action,
  type DeckSpec,
  type GameState,
  type PlayerId,
  type ScenarioSpec,
} from '@optcg/engine';
import { seedStreams } from '../../../engine/src/rng.ts';
import { pickAction } from '../../../engine/test/support/pick-action.ts';
import { deckPool, randomDeckFrom } from '../../../engine/test/support/random-deck.ts';
import { entropyFor } from '../../../engine/test/support/seed.ts';
import type { GameClientMsg, GameServerMsg, RefusalCode } from '../../../server/src/protocol.ts';
import { refusal } from '../../../server/src/refusals.ts';
import { snapshotFor } from '../../../server/src/snapshot.ts';
import { RemoteSession } from '../../src/friends/remote-session.ts';
import { GameSession, type Start } from '../../src/session/index.ts';
import { cardMap, lookup, metaDecks } from '../support.ts';
import { FakeSocket } from './fake-socket.ts';

export const SEATS = ['p1', 'p2'] as const;
export const other = (p: PlayerId): PlayerId => (p === 'p1' ? 'p2' : 'p1');
export const HUMANS = { p1: 'human', p2: 'human' } as const;
export const NAMES = { p1: 'Ana', p2: 'Ben' } as const;
export const HELLO = {
  t: 'hello',
  token: 'token-of-ana',
  stamp: { engine: ENGINE_VERSION, data: 'data', protocol: 1 },
} as const;

/** What a client receives is JSON: no `undefined`, no shared objects. */
export const wire = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** A server game from its seed: tournament decks for even seeds, random Standard decks for odd ones. */
export function serverGame(seed: number, decks: Record<PlayerId, DeckSpec> = decksOf(seed)) {
  return new GameSession(lookup, { setup: { seed, entropy: entropyFor(seed), decks } }, HUMANS);
}

function decksOf(seed: number): Record<PlayerId, DeckSpec> {
  const meta = metaDecks();
  if (seed % 2 === 0)
    return { p1: meta[seed % meta.length]!, p2: meta[(seed * 7 + 3) % meta.length]! };
  const pool = deckPool([{ cards: [...cardMap().values()] }], 'standard');
  const one = randomDeckFrom(pool, lookup, seedRng(seed), 'standard');
  const two = randomDeckFrom(pool, lookup, one.rng, 'standard');
  const bare = ({ leader, main }: DeckSpec): DeckSpec => ({ leader, main });
  return { p1: bare(one.deck), p2: bare(two.deck) };
}

/** Plays at random as the room does, until `stop` (asked at each decision) or the end. */
export function playOn(
  game: GameSession,
  rng: number,
  stop: (game: GameSession) => boolean = () => false,
): number {
  for (let i = 0; ; i++) {
    while (game.autoSkip(true));
    const seat = game.decider();
    if (!seat || stop(game)) return rng;
    let action;
    [action, rng] = pickAction(game.view(seat).actions, rng);
    if (!game.apply(seat, action, `r${i}`).ok) throw new Error('a move it offered failed');
  }
}

/** `n` positions of a random game, spread over it; `each` sees the session as it stands there. */
export function positions(seed: number, n: number, each: (game: GameSession) => void): void {
  const whole = serverGame(seed);
  let rng = playOn(whole, seedRng(seed));
  const at = new Set<number>();
  while (at.size < n) {
    let i: number;
    [i, rng] = nextInt(rng, whole.actionCount);
    at.add(i);
  }
  const game = serverGame(seed);
  playOn(game, seedRng(seed), (g) => {
    if ([...at].some((i) => i <= g.actionCount)) {
      for (const i of at) if (i <= g.actionCount) at.delete(i);
      each(g);
    }
    return at.size === 0;
  });
}

/** The bare action: who made it and under which intent are not part of it. */
const keyOf = ({ player: _p, intentId: _i, ...a }: Action) =>
  JSON.stringify(Object.entries(a).sort());

/** As in server/src/timing.ts, which needs the Worker's types. */
const WAIT_BEFORE_END_MS = 180_000;

/**
 * The server's room as its two clients meet it (`GameRoom` in server/src/game-room.ts: `hello`, `deck`,
 * `act`, `askRewind`, `answerRewind`, `end`, `rematch`, `saved`), without storage or alarms: it says no
 * `waiting` by itself, and is deleted by `remove`. Nothing a client sends is answered until `take`. While a seat is `drop`ped nothing reaches it, and what it sends is lost.
 */
export class Room {
  /** Not there before both decks are in. */
  game!: GameSession;
  /** Everything each client sent, answered or not. */
  readonly sent: Record<PlayerId, GameClientMsg[]> = { p1: [], p2: [] };
  readonly remote: Record<PlayerId, RemoteSession>;
  protected readonly inbox: Record<PlayerId, GameClientMsg[]> = { p1: [], p2: [] };
  protected readonly gone = new Set<PlayerId>();
  private intents: Record<PlayerId, { id: string; at: number; action: string }[]> = {
    p1: [],
    p2: [],
  };
  private readonly undone: Record<PlayerId, Set<string>> = { p1: new Set(), p2: new Set() };
  private asker: PlayerId | null = null;
  /** How the game ended, if not by its rules. */
  private ended: Extract<GameServerMsg, { t: 'over' }> | null = null;
  private readonly rematch = new Set<PlayerId>();
  /** The rematch, once both asked. */
  private next: GameServerMsg | null = null;
  private readonly saved = new Set<PlayerId>();
  /** Before the start: the decks that are in, and the seed the game will have. */
  private readonly decks: Partial<Record<PlayerId, DeckSpec>> = {};
  private readonly seed: number | null = null;
  /** Cancelled or deleted: the room knows nothing any more, not even that there was a game. */
  private wiped = false;
  /** When the decision being waited for came, and when each seat last came back. */
  private since = Date.now();
  protected readonly here: Record<PlayerId, number> = { p1: 0, p2: 0 };

  /** `{ seed }`: a room still waiting for both decks; its game is `serverGame(seed, decks)`. */
  constructor(game: GameSession | Start | { seed: number }) {
    if (game instanceof GameSession) this.game = game;
    else if ('seed' in game) this.seed = game.seed;
    else this.game = new GameSession(lookup, game, HUMANS);
    const client = (seat: PlayerId) =>
      new RemoteSession(
        lookup,
        seat,
        (m) => {
          this.sent[seat].push(wire(m));
          if (!this.gone.has(seat)) this.inbox[seat].push(wire(m));
        },
        { id: 'game-1', hello: HELLO },
      );
    this.remote = { p1: client('p1'), p2: client('p2') };
    if (this.game) this.showAll();
  }

  tell(seat: PlayerId, msg: GameServerMsg): void {
    if (!this.gone.has(seat)) this.remote[seat].receive(wire(msg));
  }
  /** Where the game stands: its state, and once it is over how it ended. */
  show(seat: PlayerId): void {
    // A game an update ended cannot be shown by the new build.
    if (this.ended?.reason !== 'updated') this.tell(seat, this.stateFor(seat));
    if (!this.isOver()) return;
    this.tell(seat, this.overMsg());
    if (this.next) this.tell(seat, this.next);
  }
  showAll(): void {
    for (const seat of SEATS) this.tell(seat, this.stateFor(seat));
    if (this.isOver()) for (const seat of SEATS) this.tell(seat, this.overMsg());
  }
  private stateFor(seat: PlayerId): GameServerMsg {
    return { t: 'state', seat, snapshot: snapshotFor(this.game, seat, NAMES) };
  }
  private isOver(): boolean {
    return !!this.ended || this.game.decider() === null;
  }
  /** Ends it for both: by a player, or since a new build cannot play it on. */
  finish(reason: 'ended' | 'updated'): void {
    this.asker = null;
    this.ended = {
      t: 'over',
      result: { draw: 'bothLost' },
      reason,
      record: this.game.exportRecord(),
    };
    for (const seat of SEATS) this.tell(seat, this.ended);
  }
  private overMsg(): GameServerMsg {
    if (this.ended) return this.ended;
    const result = this.game.view('p1').result!;
    return { t: 'over', result, reason: 'rules', record: this.game.exportRecord() };
  }

  /** Deletes the room, as when its time is up. Whoever is still here for something is told. */
  remove(): void {
    const tell = !this.isOver() || (this.rematch.size > 0 && !this.next);
    this.wiped = true;
    if (tell) for (const seat of SEATS) this.tell(seat, refusal('over'));
  }

  /** The seat's connection is lost, with whatever was on its way. */
  drop(seat: PlayerId): void {
    this.gone.add(seat);
    this.inbox[seat] = [];
  }
  /** It is back: the socket says `hello` first. */
  back(seat: PlayerId): void {
    this.gone.delete(seat);
    this.here[seat] = Date.now();
    this.remote[seat].reconnected();
    this.receive(seat, HELLO);
  }

  /** `seat` makes the first move of this type it is offered, from another device of theirs. */
  act(seat: PlayerId, type: Action['type'] = 'giveDon'): void {
    const action = this.game.view(seat).actions.find((a) => a.type === type);
    if (!action) throw new Error(`${seat} is not offered ${type}.`);
    const at = this.game.actionCount;
    this.receive(seat, { t: 'act', action, intentId: `other-${at}-${type}`, at });
  }

  /** The acts of a seat so far. */
  acts(seat: PlayerId) {
    return this.sent[seat].filter((m) => m.t === 'act');
  }

  /** Answers the oldest message of `seat` not answered yet. False when there is none. */
  take(seat: PlayerId): boolean {
    const msg = this.inbox[seat].shift();
    if (msg) this.receive(seat, msg);
    return msg !== undefined;
  }

  /** Answers the oldest message of `seat` not answered yet with a refusal, and does nothing else. */
  refuse(seat: PlayerId, code: RefusalCode): void {
    this.inbox[seat].shift();
    this.tell(seat, refusal(code));
  }

  /** What the server does with a message from `seat`. */
  receive(seat: PlayerId, msg: GameClientMsg): void {
    if (this.wiped) return this.tell(seat, refusal('over'));
    if (!this.game) return this.beforeStart(seat, msg);
    if (msg.t === 'hello') {
      this.show(seat);
      if (this.asker) this.tell(seat, { t: 'rewind-asked', by: NAMES[this.asker] });
    } else if (msg.t === 'act') this.apply(seat, msg);
    else if (msg.t === 'rewind-ask') {
      if (this.isOver()) return this.tell(seat, refusal('over'));
      if (this.asker) return this.tell(seat, { t: 'rewind-asked', by: NAMES[this.asker] });
      if (!this.game.moves().some((m) => m.player === seat && !m.auto))
        return this.tell(seat, refusal('no-rewind'));
      this.asker = seat;
      for (const p of SEATS) this.tell(p, { t: 'rewind-asked', by: NAMES[seat] });
    } else if (msg.t === 'rewind-answer') {
      if (this.isOver()) return this.tell(seat, refusal('over'));
      if (!this.asker) {
        this.tell(seat, refusal('stale'));
        return this.show(seat);
      }
      if (seat === this.asker) return this.tell(seat, refusal('not-your-decision'));
      if (msg.accept) return this.rewind(this.asker);
      this.asker = null;
      for (const p of SEATS) this.tell(p, { t: 'rewind-answered', accept: false });
    } else if (msg.t === 'end') {
      if (msg.unstarted) return;
      if (this.isOver()) return this.tell(seat, this.overMsg());
      // The one who decides cannot end it, nor one who has not waited long enough.
      const waited = Date.now() - Math.max(this.since, this.here[seat]);
      if (seat === this.game.decider() || waited < WAIT_BEFORE_END_MS)
        return this.tell(seat, refusal('not-yet'));
      this.finish('ended');
    } else if (msg.t === 'rematch') this.askRematch(seat);
    else if (msg.t === 'saved') this.save(seat);
    else this.show(seat);
  }

  private beforeStart(seat: PlayerId, msg: GameClientMsg): void {
    switch (msg.t) {
      // There is nothing to show yet.
      case 'hello':
        return;
      case 'deck':
        if (deckIssues(msg.deck, lookup, 'standard').length > 0)
          return this.tell(seat, refusal('bad-deck'));
        this.decks[seat] = msg.deck;
        if (!this.decks.p1 || !this.decks.p2) return;
        this.game = serverGame(this.seed!, { p1: this.decks.p1, p2: this.decks.p2 });
        this.since = Date.now();
        return this.showAll();
      case 'end':
        this.wiped = true;
        for (const p of SEATS) this.tell(p, { t: 'cancelled' });
        return;
      case 'act':
        return this.tell(seat, refusal('not-your-decision'));
      default:
        this.tell(seat, refusal('not-yet'));
    }
  }

  private askRematch(seat: PlayerId): void {
    if (!this.isOver()) return this.tell(seat, refusal('not-yet'));
    this.saved.delete(seat);
    if (this.next) return this.tell(seat, this.next);
    if (this.saved.has(other(seat))) return this.tell(seat, refusal('busy'));
    this.rematch.add(seat);
    if (this.rematch.size < 2) return;
    this.next = { t: 'rematch-ready', game: 'game-2' };
    for (const p of SEATS) this.tell(p, this.next);
  }

  /** This player left the result screen: a rematch only one of them asked for is off. */
  private save(seat: PlayerId): void {
    if (!this.isOver()) return this.tell(seat, refusal('not-yet'));
    this.saved.add(seat);
    if (this.next) return;
    const asked = this.rematch.has(other(seat));
    this.rematch.clear();
    if (asked) this.tell(other(seat), refusal('busy'));
    if (this.saved.size === 2) this.remove();
  }

  private apply(seat: PlayerId, { action, intentId, at }: Extract<GameClientMsg, { t: 'act' }>) {
    const { game } = this;
    // A resend of an applied act.
    const applied = this.intents[seat].find((x) => x.id === intentId && x.at === at);
    if (applied?.action === keyOf(action)) return this.show(seat);
    if (this.isOver()) return this.tell(seat, refusal('over'));
    if (at !== game.actionCount || this.undone[seat].has(intentId)) {
      this.tell(seat, refusal('stale'));
      return this.show(seat);
    }
    if (seat !== game.decider() && action.type !== 'concede')
      return this.tell(seat, refusal('not-your-decision'));
    if (!game.apply(seat, action, intentId).ok) return this.tell(seat, refusal('illegal'));
    while (game.autoSkip(true));
    this.intents[seat].push({ id: intentId, at, action: keyOf(action) });
    this.since = Date.now();
    if (this.asker) {
      this.asker = null;
      for (const p of SEATS) this.tell(p, { t: 'rewind-answered', accept: false });
    }
    this.showAll();
  }

  /** Goes back to `seat`'s last decision, as an accepted rewind does. */
  rewind(seat: PlayerId): void {
    this.game.backToLastDecision(seat);
    this.since = Date.now();
    this.asker = null;
    for (const p of SEATS) {
      for (const x of this.intents[p]) if (x.at >= this.game.actionCount) this.undone[p].add(x.id);
      this.intents[p] = this.intents[p].filter((x) => x.at < this.game.actionCount);
      this.tell(p, { t: 'rewind-answered', accept: true });
    }
    this.showAll();
  }
}

/**
 * A room whose clients can also be at the other end of a `FakeSocket`. A seat without one still has its
 * plain `remote`. As in `Room`, nothing a client sends is answered until `take`.
 */
export class SocketRoom extends Room {
  private readonly sockets: Partial<Record<PlayerId, FakeSocket>> = {};

  /** Takes the last socket opened as `seat`'s: it opens, and its `hello` waits for `take`. */
  join(seat: PlayerId): FakeSocket {
    const ws = FakeSocket.last;
    if (!this.sockets[seat] || this.gone.has(seat)) this.here[seat] = Date.now();
    this.sockets[seat] = ws;
    this.gone.delete(seat);
    this.inbox[seat].length = 0;
    ws.onsend = (data) => {
      if (data === 'ping') return ws.say('pong');
      const msg = JSON.parse(data) as GameClientMsg;
      this.sent[seat].push(msg);
      this.inbox[seat].push(msg);
    };
    ws.open();
    return ws;
  }
  override tell(seat: PlayerId, msg: GameServerMsg): void {
    // (`Room` shows the game before there is any socket.)
    const ws = this.sockets?.[seat];
    if (!ws) super.tell(seat, msg);
    else if (!this.gone.has(seat)) ws.say(msg);
  }
  override drop(seat: PlayerId): void {
    super.drop(seat);
    this.sockets[seat]?.break();
  }
  takeAll(seat: PlayerId): void {
    while (this.take(seat));
  }
}

/** A set position as a server game: a scenario has no `entropy` of its own, so the state is given it. */
export function serverPosition(spec: Omit<ScenarioSpec, 'cards' | 'seed'>): GameSession {
  const game = new GameSession(lookup, { scenario: { seed: 1, ...spec } }, HUMANS);
  const inside = game as unknown as { state: GameState; checkpoints: Map<number, GameState> };
  inside.state = { ...inside.state, ...seedStreams(1, entropyFor(1)) } as unknown as GameState;
  inside.checkpoints.set(0, inside.state);
  return game;
}
