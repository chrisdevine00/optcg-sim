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
 * never sent before `over`, and nothing about a failure is logged but that there was one.
 *
 * A game ends once: `over` is saved with the move that ends it, and nothing changes the game after
 * that. What the room does unasked (timing.ts) and all it says to its group (group-link.ts) happens
 * in `alarm()`, so a slow group never holds up a player.
 */
import { todayUtc } from '@optcg/cards';
import { DurableObject } from 'cloudflare:workers';
import {
  deckIssues,
  ENGINE_VERSION,
  type Action,
  type CardLookup,
  type DeckSpec,
  type PlayerId,
} from '@optcg/engine';
import { GameSession } from '../../app/src/session/index.ts';
import { ready } from './cards.ts';
import { readGameMessage } from './game-message.ts';
import { callGroup, dropGroup } from './group-link.ts';
import { currentGroup } from './group-secret.ts';
import type { Env } from './index.ts';
import type { ChallengeFormat, GameClientMsg, GameServerMsg, RefusalCode } from './protocol.ts';
import { PROTOCOL } from './protocol-number.ts';
import { randomHex } from './random.ts';
import { refusal } from './refusals.ts';
import {
  HUMANS,
  RoomStore,
  SEATS,
  type AppliedIntent,
  type Over,
  type RoomInit,
  type SeatDeck,
  type Stored,
} from './room-store.ts';
import { snapshotFor } from './snapshot.ts';
import {
  acceptSocket,
  answerPings,
  attach,
  attached,
  dropSilent,
  heard,
  heardNow,
  isUpgrade,
  openSockets,
  send,
  sendText,
  type Attached,
} from './sockets.ts';
import { dueTimes, IDLE_MS, WAIT_BEFORE_END_MS } from './timing.ts';

/** Applied acts remembered per seat, to know a resend, and as many that a rewind undid. */
const INTENTS_KEPT = 50;
/** The pause after a failure in what the room does unasked. */
const ALARM_RETRY_MS = 60_000;

type Message<T extends GameClientMsg['t']> = Extract<GameClientMsg, { t: T }>;

/**
 * The public way into a game: a WebSocket to the room `id`, which must be an id this server made
 * (`env.GAME.newUniqueId()`). The request is sent on under a path of our own, so nothing outside the
 * Worker can reach the room's `/init`.
 */
export async function openGame(env: Env, id: string, request: Request): Promise<Response> {
  if (!isUpgrade(request)) return new Response('Expected a WebSocket', { status: 426 });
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
  private readonly store: RoomStore;
  /** The hash of the group there is now: a room of another is a room of an old link. */
  private group: string | null = null;
  /** When the alarm is set for, if this instance set it. */
  private alarmAt: number | undefined;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.store = new RoomStore(ctx.storage);
    answerPings(ctx);
    void ctx.blockConcurrencyWhile(async () => {
      this.group = await currentGroup(env);
    });
  }

  /** From inside the Worker only: `POST /init` (GroupRoom) and `/socket` (`openGame`). */
  override async fetch(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/init' && request.method === 'POST')
      return this.init((await request.json()) as RoomInit);
    // Also where there is no game: a room that was cancelled or deleted keeps nothing, not even that
    // it was, and `receive` tells its players that the game is over.
    if (pathname === '/socket') return acceptSocket(this.ctx).response;
    return new Response('Not found', { status: 404 });
  }

  /**
   * Over RPC, from the group: is there an unfinished game of exactly these seats here? It changes
   * nothing, and does not count as somebody being here.
   */
  async isPlayedBy(seats: RoomInit['seats']): Promise<boolean> {
    const mine = this.store.read('seats');
    return !this.isOver() && SEATS.every((seat) => mine?.[seat].token === seats[seat].token);
  }

  override async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const msg = readGameMessage(raw);
    if (msg === null) return;
    if (typeof msg === 'string') return this.refuse(ws, msg);
    const lookup = await ready;
    let wasOver = false;
    try {
      heardNow(ws);
      // First, so that nothing below takes a silent player for one who is here.
      dropSilent(this.ctx);
      // Sent before it heard that it was dropped. It comes back with a `hello`, and its wait starts then.
      if (ws.readyState !== WebSocket.OPEN) return this.settle();
      wasOver = this.isOver();
      this.receive(ws, msg, lookup);
      this.settle();
    } catch {
      // The one thing a `hello` can change is that a game this build cannot play on ends. But for
      // that, nobody else missed anything. Closing the other player too would start their wait again
      // each time, and a seat that always fails could keep them from ever ending the game.
      const alone = msg.t === 'hello' && this.isOver() === wasOver;
      this.failed('GameRoom: a message failed', alone ? [ws] : [ws, ...this.players()]);
    }
  }

  /**
   * Memory may be ahead of storage, or storage of what the players were told: forget the one, and
   * close the sockets that may have missed something, so that each comes back to what was saved. Only
   * a fixed line is logged: the error itself may name hidden cards.
   */
  private failed(line: string, missed: WebSocket[]): void {
    this.session = undefined;
    console.error(line);
    for (const ws of new Set(missed)) ws.close(1011, 'Try again');
  }

  /** Every open socket that holds a seat. */
  private players(): WebSocket[] {
    return SEATS.flatMap((seat) => this.socketsOf(seat));
  }

  override webSocketClose(ws: WebSocket): void {
    this.settle(ws);
  }

  override webSocketError(ws: WebSocket): void {
    this.settle(ws);
  }

  /** Does whatever is due. It may come early, late or twice, but never while it still runs. */
  override async alarm(): Promise<void> {
    this.alarmAt = undefined;
    try {
      if ((this.store.read('retry')?.at ?? Infinity) <= Date.now()) {
        if (this.isOld()) dropGroup(this.store);
        else await callGroup(this.env, this.ctx.id.toString(), this.store, (msg) => this.tell(msg));
      }
      this.settle();
    } catch {
      // Not passed on: the runtime tries a failing alarm only a few times, and then the room would
      // never be deleted.
      this.failed('GameRoom: an alarm failed', this.players());
      this.setAlarm(Date.now() + ALARM_RETRY_MS);
    }
  }

  private receive(ws: WebSocket, msg: GameClientMsg, lookup: CardLookup): void {
    if (!this.store.read('seats')) return this.refuse(ws, 'over');
    // Not even noted as seen: nobody plays here any more, and 7 days later it is deleted.
    if (this.isOld()) return this.refuse(ws, 'bad-link');
    if (msg.t === 'hello') return this.hello(ws, msg, lookup);
    const seat = seatOf(ws);
    if (!seat) return this.refuse(ws, 'not-a-player');
    this.store.write({ seen: Date.now() });
    switch (msg.t) {
      case 'deck':
        return this.deck(ws, seat, msg, lookup);
      case 'act':
        return this.act(ws, seat, msg, lookup);
      case 'rewind-ask':
        return this.askRewind(ws, seat, lookup);
      case 'rewind-answer':
        return this.answerRewind(ws, seat, msg.accept, lookup);
      case 'end':
        return this.end(ws, seat, msg, lookup);
      case 'rematch':
        return this.rematch(ws, seat);
      case 'saved':
        return this.saved(ws, seat);
    }
  }

  private isOver(): boolean {
    return this.store.read('over') !== undefined;
  }

  /** The link was reset since this game was made. Its players are gone from the group there is now. */
  private isOld(): boolean {
    return this.store.read('group') !== this.group;
  }

  /**
   * After everything that happens: closes the sockets that fell silent, deletes the room if it is time,
   * tells the waiting player what is new (`gone` is a socket that is closing), and sets the alarm for
   * what comes next.
   */
  private settle(gone?: WebSocket): void {
    dropSilent(this.ctx, gone);
    if (dueTimes(this.store, []).remove <= Date.now()) this.remove();
    this.tellWaiting(gone);
    const next = Math.min(...Object.values(dueTimes(this.store, heard(this.ctx, gone))));
    if (next !== this.alarmAt && next !== Infinity) this.setAlarm(next);
  }

  private setAlarm(at: number): void {
    this.alarmAt = at;
    // Not awaited: the runtime holds everything sent until the write is safe.
    void this.ctx.storage.setAlarm(at);
  }

  // -------------------------------------------------------------------------------------------
  // Starting
  // -------------------------------------------------------------------------------------------

  private async init({ seats, group, format, decks }: RoomInit): Promise<Response> {
    const lookup = await ready;
    if (this.store.read('seats')) return new Response('Already made', { status: 409 });
    const now = Date.now();
    try {
      // The seats go in with the start: a room that failed half way would answer 409 from then on.
      this.ctx.storage.transactionSync(() => {
        this.store.write({ seats, group, format, createdAt: now, seen: now });
        // A deck this build no longer allows is left out, and its player sends one as for any game.
        for (const seat of SEATS)
          if (decks && legal(decks[seat], format, lookup)) this.addDeck(seat, decks[seat], lookup);
      });
    } catch {
      this.session = undefined;
      console.error('GameRoom: a game could not be made');
      return new Response('Not made', { status: 500 });
    }
    this.settle();
    return new Response(null, { status: 204 });
  }

  private hello(ws: WebSocket, { token, stamp }: Message<'hello'>, lookup: CardLookup): void {
    const seats = this.store.read('seats');
    const seat = SEATS.find((p) => seats?.[p].token === token);
    if (!seat) return this.refuse(ws, 'not-a-player');
    this.store.write({ seen: Date.now() });
    if (
      stamp.engine !== ENGINE_VERSION ||
      stamp.data !== this.env.DATA_VERSION ||
      stamp.protocol !== PROTOCOL
    )
      return this.refuse(ws, 'update-required');
    // Its first connection (a silent one is closed by now), so the seat was away until now. Another
    // device, or this one saying hello again, changes nothing.
    if (this.socketsOf(seat).length === 0)
      this.store.write({ here: { ...this.store.read('here'), [seat]: Date.now() } });
    attach<Seated>(ws, { ...attached(ws), seat });
    // Before both decks are in there is nothing to show yet.
    if (!this.store.read('setup')) return;
    this.show(ws, seat, lookup);
    const asker = this.store.read('ask');
    if (asker) send(ws, this.askedBy(asker));
    // What the seat was told before goes to this socket too, unless there is news for all of them.
    if (this.store.read('clock')?.told !== undefined && !this.tellWaiting()) this.sendWaiting([ws]);
  }

  private deck(
    ws: WebSocket,
    seat: PlayerId,
    { deck, pool }: Message<'deck'>,
    lookup: CardLookup,
  ): void {
    if (this.store.read('setup')) return this.show(ws, seat, lookup);
    if (!legal({ deck, pool }, this.store.read('format')!, lookup))
      return this.refuse(ws, 'bad-deck');
    this.addDeck(seat, { deck, pool }, lookup);
    if (this.session) this.showAll(this.session);
  }

  /** Save a seat's legal deck, and start the game if it is the second. */
  private addDeck(seat: PlayerId, { deck, pool }: SeatDeck, lookup: CardLookup): void {
    const format = this.store.read('format')!;
    const decks = { ...this.store.read('decks'), [seat]: deck };
    this.store.write({
      decks,
      ...(format === 'sealed' ? { pools: { ...this.store.read('pools'), [seat]: pool } } : {}),
    });
    if (decks.p1 && decks.p2) this.start({ p1: decks.p1, p2: decks.p2 }, format, lookup);
  }

  private start(
    decks: Record<PlayerId, DeckSpec>,
    format: ChallengeFormat,
    lookup: CardLookup,
  ): void {
    const setup: Stored['setup'] = {
      // Unused beside `entropy`, which every random draw comes from; a setup must have one.
      seed: crypto.getRandomValues(new Uint32Array(1))[0]!,
      entropy: randomHex(),
      decks,
      // Friends roll for who chooses first or second. The dice are the server's, like every draw.
      dice: true,
      ...(format === 'sealed' ? { format } : {}),
    };
    const session = new GameSession(lookup, { setup }, HUMANS);
    this.session = session;
    answerForced(session);
    this.save(
      session,
      {
        setup,
        versions: session.versions,
        rewinds: [],
        intents: { p1: [], p2: [] },
        undone: { p1: [], p2: [] },
      },
      ['decks'],
    );
  }

  // -------------------------------------------------------------------------------------------
  // Playing
  // -------------------------------------------------------------------------------------------

  private act(
    ws: WebSocket,
    seat: PlayerId,
    { action, intentId, at }: Message<'act'>,
    lookup: CardLookup,
  ): void {
    if (!this.store.read('setup')) return this.refuse(ws, 'not-your-decision');
    const intents = this.store.read('intents')!;
    // First of all: a resend of an applied act has an old `at`, and may have ended the game.
    // Anything else under that id and `at` goes on, and is stale.
    const applied = intents[seat].find((x) => x.id === intentId && x.at === at);
    if (applied && sameAction(applied.action, action)) return this.show(ws, seat, lookup);
    const session = this.running(ws, lookup);
    if (!session) return;
    // The action count repeats after a rewind, so an undone act sent again late could fit once more.
    if (at !== session.actionCount || this.store.read('undone')![seat].includes(intentId)) {
      this.refuse(ws, 'stale');
      return this.show(ws, seat, lookup);
    }
    // Either player may concede at any time; the engine allows it.
    if (seat !== session.decider() && action.type !== 'concede')
      return this.refuse(ws, 'not-your-decision');
    if (!session.apply(seat, action, intentId).ok) {
      // Nothing changed either way, but a move this seat was offered should have worked.
      if (session.view(seat).actions.some((a) => sameAction(a, action)))
        console.error('GameRoom: the engine failed on a move it offered');
      return this.refuse(ws, 'illegal');
    }
    answerForced(session);
    const asker = this.store.read('ask');
    this.save(session, {
      intents: {
        ...intents,
        [seat]: [...intents[seat], { id: intentId, at, action }].slice(-INTENTS_KEPT),
      },
    });
    if (asker) this.tell({ t: 'rewind-answered', accept: false });
    this.showAll(session);
    if (this.store.read('over')) this.tell(this.overMsg());
  }

  private askRewind(ws: WebSocket, seat: PlayerId, lookup: CardLookup): void {
    const session = this.running(ws, lookup);
    if (!session) return;
    const pending = this.store.read('ask');
    // One at a time, whoever asks: a second player who asks is shown the first one's, to answer it.
    if (pending) return send(ws, this.askedBy(pending));
    if (!session.moves().some((m) => m.player === seat && !m.auto))
      return this.refuse(ws, 'no-rewind');
    this.store.write({ ask: seat });
    // To the asker too: a move may have come between, and then they have to know that it is still open.
    this.tell(this.askedBy(seat));
  }

  private answerRewind(ws: WebSocket, seat: PlayerId, accept: boolean, lookup: CardLookup): void {
    const session = this.running(ws, lookup);
    if (!session) return;
    const asker = this.store.read('ask');
    if (!asker) {
      // A move, or this seat's other device, was first.
      this.refuse(ws, 'stale');
      return this.show(ws, seat, lookup);
    }
    if (seat === asker) return this.refuse(ws, 'not-your-decision');
    if (!accept) {
      this.store.write({}, ['ask']);
      return this.tell({ t: 'rewind-answered', accept });
    }
    // No move came since the ask (it would have ended it), so this is still the point meant then.
    session.backToLastDecision(asker);
    const intents = this.store.read('intents')!;
    const undone = this.store.read('undone')!;
    const kept = (x: AppliedIntent) => x.at < session.actionCount;
    const after = (p: PlayerId) => {
      const ids = intents[p].filter((x) => !kept(x)).map((x) => x.id);
      return [...new Set([...undone[p], ...ids])].slice(-INTENTS_KEPT);
    };
    this.save(session, {
      rewinds: session.rewinds,
      intents: { p1: intents.p1.filter(kept), p2: intents.p2.filter(kept) },
      undone: { p1: after('p1'), p2: after('p2') },
    });
    this.tell({ t: 'rewind-answered', accept });
    this.showAll(session);
  }

  private askedBy(seat: PlayerId): GameServerMsg {
    return { t: 'rewind-asked', by: this.store.read('seats')![seat].name };
  }

  // -------------------------------------------------------------------------------------------
  // Waiting and ending
  // -------------------------------------------------------------------------------------------

  /**
   * Tells the seat that is not deciding that the decider left, came back, or has been idle: only what
   * differs from what it was last told. Says whether anything did.
   */
  private tellWaiting(gone?: WebSocket): boolean {
    const clock = this.store.read('clock');
    if (!clock) return false;
    const connected = this.socketsOf(clock.decider).some((ws) => ws !== gone);
    if (connected === clock.told) return false;
    if (connected && clock.told === undefined && Date.now() < clock.since + IDLE_MS) return false;
    this.store.write({ clock: { ...clock, told: connected } });
    this.sendWaiting(this.socketsOf(other(clock.decider)));
    return true;
  }

  /** What `clock` says was told, to those of `sockets` that are the waiting seat's. */
  private sendWaiting(sockets: WebSocket[]): void {
    const { decider, told } = this.store.read('clock')!;
    const since = this.waitingSince();
    const { name } = this.store.read('seats')![decider];
    for (const ws of sockets)
      if (seatOf(ws) === other(decider))
        send(ws, { t: 'waiting', for: name, connected: told!, since, now: Date.now() });
  }

  /**
   * When the wait of the seat that is not deciding began: with the decision, or when that seat came
   * back, if that was later. Time a player was away is not time they waited.
   */
  private waitingSince(): number {
    const { decider, since } = this.store.read('clock')!;
    return Math.max(since, this.store.read('here')?.[other(decider)] ?? since);
  }

  private end(
    ws: WebSocket,
    seat: PlayerId,
    { unstarted }: Message<'end'>,
    lookup: CardLookup,
  ): void {
    if (!this.store.read('setup')) {
      this.wipe('cancelled');
      return this.tell({ t: 'cancelled' });
    }
    if (unstarted) return;
    if (this.store.read('over')) return send(ws, this.overMsg());
    const session = this.running(ws, lookup);
    if (!session) return;
    const { decider } = this.store.read('clock')!;
    if (seat === decider || Date.now() < this.waitingSince() + WAIT_BEFORE_END_MS)
      return this.refuse(ws, 'not-yet');
    this.finish('ended', session);
  }

  /** End a game that the rules did not end: nobody won it. (`save` ends one by the rules.) */
  private finish(reason: 'ended' | 'updated', session?: GameSession): void {
    const over: Over = { result: { draw: 'bothLost' }, reason, at: Date.now() };
    this.store.writeOver(ending(over), ['clock', 'ask'], session);
    this.tell(this.overMsg());
  }

  private overMsg(): GameServerMsg {
    const { result, reason } = this.store.read('over')!;
    return { t: 'over', result, reason, record: this.store.record() };
  }

  // -------------------------------------------------------------------------------------------
  // After the game
  // -------------------------------------------------------------------------------------------

  private saved(ws: WebSocket, seat: PlayerId): void {
    if (!this.store.read('over')) return this.refuse(ws, 'not-yet');
    // `settle` deletes the room once both are in.
    const saved = { ...this.store.read('saved'), [seat]: true as const };
    const rematch = this.store.read('rematch');
    if (rematch?.game) return this.store.write({ saved });
    // This player left the result screen: a rematch only one of them asked for is off.
    this.store.write({ saved }, ['rematch']);
    if (rematch?.asked[other(seat)]) this.tell(refusal('busy'), other(seat));
  }

  private rematch(ws: WebSocket, seat: PlayerId): void {
    if (!this.store.read('over')) return this.refuse(ws, 'not-yet');
    // Whoever asks is here (again).
    const left = this.store.read('saved')?.[other(seat)];
    this.store.write({ saved: left ? { [other(seat)]: left } : {} });
    const before = this.store.read('rematch');
    if (before?.game) {
      // Until it is ready the group is being asked, and both will hear.
      if (before.ready) send(ws, { t: 'rematch-ready', game: before.game });
      return;
    }
    if (left) return this.refuse(ws, 'busy');
    const at = Date.now();
    const asked = { ...before?.asked, [seat]: true as const };
    if (!asked.p1 || !asked.p2) return this.store.write({ rematch: { asked, at } });
    // One id, saved before the group hears of it: however often the group is asked, one game.
    const game = this.env.GAME.newUniqueId().toString();
    this.store.write({ rematch: { asked, at, game }, retry: { tries: 0, at } });
  }

  /** Delete the room because its time is up. Whoever is still here for something is told. */
  private remove(): void {
    const over = this.store.read('over');
    const rematch = this.store.read('rematch');
    this.wipe('deleted');
    if (!over || (rematch && !rematch.ready)) this.tell(refusal('over'));
  }

  /**
   * Delete everything at once, but for what the group has still to hear: that nobody is playing here
   * any more. Of a finished game it was told at the end, or that notice is still on its way.
   */
  private wipe(how: 'cancelled' | 'deleted'): void {
    const { store } = this;
    const at = Date.now();
    const notice = store.read('notice') ?? (store.read('over') ? undefined : { how, at });
    const group = store.read('group')!;
    const retry = store.read('retry') ?? { tries: 0, at };
    this.session = undefined;
    this.alarmAt = undefined;
    if (notice && !this.isOld()) store.clearTo({ group, notice, retry });
    else store.clear();
  }

  // -------------------------------------------------------------------------------------------
  // The game
  // -------------------------------------------------------------------------------------------

  /** The game, for a request that needs it running. If it is not, its sender is told why. */
  private running(ws: WebSocket, lookup: CardLookup): GameSession | null {
    if (!this.store.read('setup')) this.refuse(ws, 'not-yet');
    else if (this.store.read('over')) this.refuse(ws, 'over');
    else {
      const session = this.game(lookup);
      if (session) return session;
      this.finish('updated');
    }
    return null;
  }

  /**
   * The running game, rebuilt from storage after a sleep. Null when this build cannot play it on:
   * its versions are not the ones it was started under, or it does not replay (such a game
   * ends as `updated`). A failed storage read is not that: it throws, and the client can retry.
   */
  private game(lookup: CardLookup): GameSession | null {
    if (this.session) return this.session;
    const versions = this.store.read('versions')!;
    const setup = this.store.read('setup')!;
    const actions = [...this.store.read('actions')!];
    const rewinds = this.store.read('rewinds')!;
    const auto = [...this.store.read('auto')!];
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

  /**
   * Save where the game stands, and what changed with it, in one transaction. The decision is a new
   * one: its time starts now, and a rewind that was asked is off. If the rules ended the game, its
   * end is saved with the move.
   */
  private save(
    session: GameSession,
    also: Partial<Stored>,
    remove: readonly (keyof Stored)[] = [],
  ): void {
    const at = Date.now();
    const values = { ...also, actions: session.actionsSince(0), auto: session.autoSkipped };
    const decider = session.decider();
    if (decider) {
      this.store.write({ ...values, clock: { decider, since: at } }, [...remove, 'ask']);
      return;
    }
    const over: Over = { result: session.view('p1').result!, reason: 'rules', at };
    this.store.writeOver({ ...values, ...ending(over) }, [...remove, 'clock', 'ask'], session);
  }

  // -------------------------------------------------------------------------------------------
  // Sockets
  // -------------------------------------------------------------------------------------------

  private refuse(ws: WebSocket, code: RefusalCode): void {
    send(ws, refusal(code));
  }

  /**
   * Where the game stands, to one socket of `seat`: its state, and once it is over how it ended and
   * the rematch. A game this build cannot play on has no state to show.
   */
  private show(ws: WebSocket, seat: PlayerId, lookup: CardLookup): void {
    const over = this.store.read('over');
    const session = over?.reason === 'updated' ? null : this.game(lookup);
    if (!session && !over) return this.finish('updated');
    if (session) send(ws, this.stateOf(session, seat));
    if (!over) return;
    send(ws, this.overMsg());
    const rematch = this.store.read('rematch');
    if (rematch?.ready) send(ws, { t: 'rematch-ready', game: rematch.game! });
  }

  /** Each connected seat's own state, to every device it has open. */
  private showAll(session: GameSession): void {
    for (const seat of SEATS)
      if (this.socketsOf(seat).length > 0) this.tell(this.stateOf(session, seat), seat);
  }

  /** To every open device of one seat, or of both. */
  private tell(msg: GameServerMsg, seat?: PlayerId): void {
    const text = JSON.stringify(msg);
    for (const p of seat ? [seat] : SEATS) for (const ws of this.socketsOf(p)) sendText(ws, text);
  }

  private socketsOf(seat: PlayerId): WebSocket[] {
    return openSockets(this.ctx).filter((ws) => seatOf(ws) === seat);
  }

  private stateOf(session: GameSession, seat: PlayerId): GameServerMsg {
    const { p1, p2 } = this.store.read('seats')!;
    const names = { p1: p1.name, p2: p2.name };
    return { t: 'state', seat, snapshot: snapshotFor(session, seat, names) };
  }
}

const other = (seat: PlayerId): PlayerId => (seat === 'p1' ? 'p2' : 'p1');

function legal({ deck, pool }: SeatDeck, format: ChallengeFormat, lookup: CardLookup): boolean {
  const opened = format === 'sealed' ? pool : undefined;
  return deckIssues(deck, lookup, format, undefined, opened, todayUtc()).length === 0;
}

/** What is saved with the end of a game: how it ended, and that the group is to be told. */
const ending = (over: Over): Partial<Stored> => ({
  over,
  notice: { how: 'over', at: over.at },
  retry: { tries: 0, at: over.at },
});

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

/** Kept on a socket through hibernation: the seat it proved with its token. */
interface Seated extends Attached {
  seat?: PlayerId;
}
const seatOf = (ws: WebSocket): PlayerId | null => attached<Seated>(ws).seat ?? null;
