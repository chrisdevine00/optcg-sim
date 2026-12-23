/**
 * A friend game as one of its two players has it. The game is on the server (server/src/game-room.ts);
 * this holds the last snapshot of it that the server sent this seat, and stands where a `GameSession`
 * stands for a game on this device. It knows no network: `send` takes what goes out, and `receive` is
 * given what comes in.
 *
 * A move is not made here. `apply` sends it, and the position changes when the server's next `state`
 * comes. Only one act is ever on its way: the rest of a move waits for the answer (`applyMove`).
 */
import {
  ENGINE_VERSION,
  type Action,
  type CardLookup,
  type Decision,
  type GameEvent,
  type Intent,
  type PlayerId,
  type Preview,
  type ProjectedView,
  type Reason,
} from '@optcg/engine';
import type {
  GameClientMsg,
  GameServerMsg,
  RefusalCode,
  Refused,
  SeatSnapshot,
} from '../../../server/src/protocol.ts';
import {
  newIntentId,
  type ApplyResult,
  type SessionPort,
  type SessionRecord,
  type Simulation,
} from '../session/index.ts';
import { Mirror } from './mirror.ts';

type Client<T extends GameClientMsg['t']> = Extract<GameClientMsg, { t: T }>;
type Server<T extends GameServerMsg['t']> = Extract<GameServerMsg, { t: T }>;
export type Act = Client<'act'>;

/** Why the rest of a move was not sent. The controller says the same of a move on this device. */
export const MOVE_STOPPED = 'Something changed. Check the battle and finish.';

/** Refusals that are never about an act: one on its way is still on its way. */
const NOT_OF_AN_ACT: ReadonlySet<RefusalCode> = new Set<RefusalCode>([
  'no-rewind',
  'not-yet',
  'busy',
  'limit',
  'bad-name',
  'bad-deck',
]);

/** A move being sent: what is left of it, and what its last act was, at which position. */
interface Sending {
  intentId: string;
  rest: readonly Action[];
  last: { action: Action; at: number; decision: Decision | null } | null;
}

/** What to do next with a move. */
type Next = { send: Action; rest: readonly Action[] } | 'end' | { stop: Action };

export class RemoteSession implements SessionPort {
  readonly engineVersion = ENGINE_VERSION;
  /** Every rewind is the server's (`askRewind`), and none is redone. */
  readonly canForward = false;
  version = 0;

  /**
   * The act on its way, exactly as sent: after a new connection it is sent again unchanged, which the
   * server knows from a new one. Null when there is none.
   */
  unanswered: Act | null = null;
  /** Why the last move was not sent to its end. Null when it was, and from the next move on. */
  stopped: string | null = null;
  /**
   * The last act sent that is not in the server's game, exactly as it was sent: refused, never
   * received, or undone. To make it again, make it anew (`apply`): this one is void. A lost `concede`
   * is the one to look for: its player meant it whatever the position. Null from the next move on.
   */
  lost: Act | null = null;
  /** The lost act was not the last of its move. */
  private lostRest = false;
  /** The last thing the server refused. Null from the next move on. */
  refusal: Pick<Refused, 'code' | 'message'> | null = null;
  /** The end of the game: its result, why it ended, and its record. */
  over: Server<'over'> | null = null;
  /** The other player is away or taking their time; it holds until the game moves on. */
  waiting: Server<'waiting'> | null = null;
  /** The answer to the last ask to go back. */
  rewindAnswered: { accept: boolean } | null = null;
  /** The game was ended before it started. */
  cancelled = false;
  /** The id of the new game, once both players asked for a rematch. */
  rematch: string | null = null;

  /** Tells this game from another, where a game on this device has its seed. */
  readonly gameId: string;
  private readonly hello: Client<'hello'>;
  private readonly listeners = new Set<() => void>();
  private snapshot: SeatSnapshot | null = null;
  /** The open request to go back, whoever made it. */
  private ask: { by: string } | null = null;
  private mirrored: Mirror | null | undefined;
  private move: Sending | null = null;
  /** The last move in the log when the act on its way was sent. */
  private sentAfter = '';
  /** The server refused an act, so its game is not the one shown here: nothing is sent until it comes. */
  private behind = false;

  constructor(
    private readonly cards: CardLookup,
    readonly seat: PlayerId,
    private readonly send: (msg: GameClientMsg) => void,
    /** `hello` is also how a client asks for the position again. */
    game: { id: string; hello: Client<'hello'> },
  ) {
    this.gameId = game.id;
    this.hello = game.hello;
  }

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  private changed(): void {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  // -------------------------------------------------------------------------------------------
  // What the server says
  // -------------------------------------------------------------------------------------------

  receive(msg: GameServerMsg): void {
    switch (msg.t) {
      case 'state':
        this.onState(msg);
        break;
      case 'refused':
        this.onRefused(msg);
        break;
      case 'over':
        this.over = msg;
        if (this.snapshot) this.snapshot = ended(this.snapshot, msg);
        this.dropMove();
        this.waiting = null;
        this.ask = null;
        break;
      case 'waiting':
        this.waiting = msg;
        break;
      case 'rewind-asked':
        this.ask = { by: msg.by };
        this.rewindAnswered = null;
        break;
      case 'rewind-answered':
        this.ask = null;
        this.rewindAnswered = { accept: msg.accept };
        break;
      case 'cancelled':
        this.cancelled = true;
        this.dropMove();
        break;
      case 'rematch-ready':
        this.rematch = msg.game;
        break;
    }
    this.changed();
  }

  /** The data of more cards is there now: what was worked out without it is worked out again. */
  cardsCame(): void {
    this.mirrored = undefined;
    this.changed();
  }

  private onState({ seat, snapshot }: Server<'state'>): void {
    if (seat !== this.seat) throw new Error(`A state for seat ${seat} came to seat ${this.seat}.`);
    // (What came before the first position is about that position.)
    if (this.snapshot && snapshot.actionCount !== this.snapshot.actionCount) {
      this.waiting = null;
      this.ask = null;
    }
    this.snapshot = this.over ? ended(snapshot, this.over) : snapshot;
    this.mirrored = undefined;
    this.behind = false;
    // A late `stale` can be about something sent before it.
    if (this.lost && this.isMade(this.lost)) {
      this.lost = null;
      this.refusal = null;
      this.stopped = this.lostRest ? MOVE_STOPPED : null;
    }
    const act = this.unanswered;
    if (!act) return;
    const { moves } = snapshot.log;
    // The same position as when it was sent: not the answer yet. The count alone does not tell, since
    // a rewind and other moves can bring it back.
    if (snapshot.actionCount === act.at && lastMove(moves) === this.sentAfter) return;
    // The count can be past it by the other player's moves, or by others made after a rewind.
    if (!this.isMade(act)) {
      this.lose(act);
      this.stopped = MOVE_STOPPED;
      return;
    }
    this.unanswered = null;
    this.goOn();
  }

  /** Is this act in the server's game? */
  private isMade(act: Act): boolean {
    return this.state().log.moves.some(
      (m) => m.player === this.seat && m.intentId === act.intentId && m.end > act.at,
    );
  }

  private lose(act: Act): void {
    this.lost = act;
    this.lostRest = !!this.move?.rest.length;
    this.dropMove();
  }

  /**
   * There is a new connection. What the lost one did not bring is not known: the server says again what
   * still holds once it has answered `hello`, so call this before that answer is given to `receive`.
   */
  reconnected(): void {
    this.ask = null;
    this.waiting = null;
    this.changed();
  }

  private onRefused({ code, message }: Refused): void {
    this.refusal = { code, message };
    if (!this.unanswered || NOT_OF_AN_ACT.has(code)) return;
    this.lose(this.unanswered);
    this.behind = true;
    // After `stale` the server sends the position by itself; after these it does not.
    if (code === 'illegal' || code === 'not-your-decision' || (code === 'over' && !this.over))
      this.send(this.hello);
  }

  private dropMove(): void {
    this.unanswered = null;
    this.move = null;
  }

  // -------------------------------------------------------------------------------------------
  // Acting
  // -------------------------------------------------------------------------------------------

  apply(player: PlayerId, viewAction: Action, intentId?: string): ApplyResult {
    return this.applyMove(player, [viewAction], intentId ?? viewAction.intentId);
  }

  /**
   * Makes one move of one or more actions: sends the first, and each of the others once the server
   * has answered the last. If the move cannot be sent to its end, `stopped` says so.
   *
   * `ok` means that nothing is wrong, not that an answer will come: a move with nothing left to send (a
   * block step that the server has answered itself) is `ok` too. Wait for one only if `unanswered` is
   * set.
   */
  applyMove(
    player: PlayerId,
    actions: readonly Action[],
    intentId: string = newIntentId(),
  ): ApplyResult {
    this.mine(player);
    if (this.over || this.cancelled) return { ok: false, error: 'The game is over.' };
    if (this.busy) return { ok: false, error: 'Waiting for the server.' };
    const move: Sending = { intentId, rest: actions, last: null };
    const next = this.nextOf(move);
    if (next === 'end') return { ok: true };
    if ('stop' in next)
      return { ok: false, error: this.whyNot(player, next.stop)?.text ?? NOT_NOW.text };
    this.stopped = null;
    this.lost = null;
    this.refusal = null;
    this.sendAct(move, next);
    this.changed();
    return { ok: true };
  }

  /** Asks the other player to let this one go back to their last decision. */
  askRewind(): void {
    this.rewindAnswered = null;
    this.send({ t: 'rewind-ask' });
    this.changed();
  }

  /** The last act of a move was answered: send the next, if it still fits. */
  private goOn(): void {
    const { move } = this;
    if (!move) return;
    const next = this.nextOf(move);
    if (typeof next === 'object' && 'send' in next) return this.sendAct(move, next);
    this.move = null;
    if (next !== 'end') this.stopped = MOVE_STOPPED;
  }

  private sendAct(
    { intentId }: Sending,
    { send, rest }: { send: Action; rest: readonly Action[] },
  ): void {
    const at = this.actionCount;
    const { intentId: _, ...action } = { ...send, player: this.seat };
    this.move = {
      intentId,
      rest,
      last: { action: send, at, decision: this.view(this.seat).decision },
    };
    // Before it goes: an answer may come while it is being sent.
    this.sentAfter = lastMove(this.state().log.moves);
    this.unanswered = { t: 'act', action: action as Action, intentId, at };
    this.send(this.unanswered);
  }

  /**
   * The controller's rules for a staged sequence (`actSequence`), and two more: the server may have
   * answered a window by itself, and it keeps a choice of hidden cards open until it is told `done`.
   */
  private nextOf(move: Sending): Next {
    if (this.decider() === null) return 'end';
    const { decision, turn } = this.view(this.seat);
    const first = move.last === null;
    const open = this.stillOpen(move);
    // The game went on without this move: what is left of it was meant for another decision.
    const passed = !first && this.passedBy(move);
    for (let i = 0; i < move.rest.length; i++) {
      const action = move.rest[i]!;
      const step = turn.battleStep;
      const inBattle = step === 'attack' || step === 'block' || step === 'counter';
      if (action.type === 'block' && decision?.kind === 'counter' && !passed) continue;
      if (action.type === 'endCounter' && !first && (passed || !inBattle)) continue;
      // It would answer whatever is asked now.
      if (action.type === 'done' && !first && !open) continue;
      const lost = passed || (action.type === 'pick' && move.last?.action.type === 'pick' && !open);
      if (lost || !this.offers(action)) return { stop: action };
      return { send: action, rest: move.rest.slice(i + 1) };
    }
    if (!open) return 'end';
    const left = this.view(this.seat).actions.filter((a) => a.type !== 'concede');
    const [only] = left;
    return left.length === 1 && only?.type === 'done' ? { send: only, rest: [] } : 'end';
  }

  /** Is the choice that the last act picked for still asking? A pick that ends it has consequences. */
  private stillOpen({ last }: Sending): boolean {
    if (last?.action.type !== 'pick' || !this.snapshot) return false;
    const { decision } = this.snapshot.view;
    return (
      this.actionCount === last.at + 1 &&
      this.snapshot.log.events[last.at]?.length === 0 &&
      decision?.kind === 'choose' &&
      decision.player === this.seat &&
      decision.prompt === last.decision?.prompt &&
      // Unlimited is absent, or null once it has been JSON.
      (decision.max ?? Infinity) === (last.decision.max ?? Infinity) - 1
    );
  }

  /** Since the last act, has anyone made another move? What the server skipped is not one. */
  private passedBy({ intentId, last }: Sending): boolean {
    return this.state().log.moves.some(
      (m) => m.end > last!.at && !m.auto && (m.intentId !== intentId || m.player !== this.seat),
    );
  }

  /**
   * No act can be sent now: one is on its way, or was refused and the position it met is not known yet.
   */
  get busy(): boolean {
    return !this.snapshot || this.unanswered !== null || this.behind;
  }

  /**
   * The choice being asked has picks in it already, which are kept: the player made them before a reload.
   * Only a pick that leaves its choice open has nothing in the log.
   */
  get picksKept(): boolean {
    const { log, view, actionCount } = this.state();
    return (
      view.decision?.kind === 'choose' &&
      view.decision.player === this.seat &&
      log.moves.at(-1)?.player === this.seat &&
      log.events[actionCount - 1]?.length === 0
    );
  }

  private offers(intent: Intent | Action): boolean {
    // Either player may concede at any time; the view offers it to the one who decides.
    if (intent.type === 'concede') return true;
    const key = keyOf(intent);
    return this.view(this.seat).actions.some((a) => keyOf(a) === key);
  }

  // -------------------------------------------------------------------------------------------
  // Reading
  // -------------------------------------------------------------------------------------------

  /** The first position has come. Nothing can be read before. */
  get ready(): boolean {
    return this.snapshot !== null;
  }

  private state(): SeatSnapshot {
    if (!this.snapshot) throw new Error('No state has come from the server yet.');
    return this.snapshot;
  }

  /** The same, for `player`'s eyes: this device is sent only its own seat's. */
  private mine(player: PlayerId): void {
    if (player !== this.seat)
      throw new Error(`This device has seat ${this.seat}, so it cannot answer for seat ${player}.`);
  }

  /** The other player asks to go back, and this one has not answered. */
  get rewindAsked(): { by: string } | null {
    return this.ask && this.names && this.ask.by !== this.names[this.seat] ? this.ask : null;
  }
  /**
   * This player's own request is open. The server says so only to a player who comes back, or who asks
   * again, so it is false right after `askRewind`.
   */
  get ownRewindAsk(): boolean {
    return this.ask !== null && this.ask.by === this.names?.[this.seat];
  }

  get names(): Record<PlayerId, string> | null {
    return this.snapshot?.names ?? null;
  }
  get actionCount(): number {
    return this.state().actionCount;
  }
  get rewound(): boolean {
    return this.state().rewound;
  }

  view(player: PlayerId): ProjectedView {
    this.mine(player);
    return this.state().view;
  }
  decider(): PlayerId | null {
    return this.over || this.cancelled ? null : this.state().decider;
  }
  characterSlots(player: PlayerId): number[] {
    return this.state().slots[player];
  }
  turns(): SeatSnapshot['turns'] {
    return this.state().turns;
  }
  /** A friend game is always played from its start, before any Life card is placed. */
  initialLife(): Record<PlayerId, number> {
    return { p1: 0, p2: 0 };
  }
  log(viewer: PlayerId): SeatSnapshot['log'] {
    this.mine(viewer);
    return this.state().log;
  }
  eventsFrom(index: number, viewer: PlayerId): GameEvent[] {
    return this.log(viewer).events.slice(index).flat();
  }
  eventTypesFrom(index: number): string[] {
    return this.eventsFrom(index, this.seat).map((e) => e.type);
  }
  startEventsFor(viewer: PlayerId): GameEvent[] {
    return this.log(viewer).start;
  }
  /** Of the finished game. There is no record on this device before. */
  exportRecord(): SessionRecord {
    return this.over ? structuredClone(this.over.record) : unavailable('exportRecord');
  }

  // -------------------------------------------------------------------------------------------
  // Questions about this seat's moves, asked of the mirror
  // -------------------------------------------------------------------------------------------

  private mirror(): Mirror | null {
    if (this.mirrored === undefined) this.mirrored = Mirror.of(this.state().search, this.cards);
    return this.mirrored;
  }

  /** What the server offers is legal and nothing else is; the mirror only knows the reasons. */
  whyNot(player: PlayerId, intent: Intent): Reason | null {
    this.mine(player);
    if (this.decider() === null) return { text: 'The game is over.' };
    if (this.offers(intent)) return null;
    const reason = this.mirror()?.whyNot(intent);
    if (reason) return reason;
    return this.decider() === this.seat
      ? NOT_NOW
      : { text: 'Your opponent is deciding right now.' };
  }

  preview(player: PlayerId, viewAction: Action): Preview | null {
    this.mine(player);
    return this.mirror()?.preview(viewAction) ?? null;
  }

  optionalCostPayable(player: PlayerId, viewAction: Action): boolean | null {
    this.mine(player);
    return this.mirror()?.optionalCostPayable(viewAction) ?? null;
  }

  pendingLifeCard(player: PlayerId): string | null {
    this.mine(player);
    return this.mirror()?.pendingLifeCard() ?? null;
  }

  simulate(player: PlayerId, staged: Action[]): Simulation {
    const view = this.view(player);
    return (
      this.mirror()?.simulate(staged) ?? {
        ok: false,
        error: 'Preview unavailable',
        view,
        damage: null,
        lifeAfter: { p1: view.zones.p1.life.length, p2: view.zones.p2.life.length },
        ko: [],
        gameOver: false,
      }
    );
  }

  // -------------------------------------------------------------------------------------------
  // What a friend game does not have
  // -------------------------------------------------------------------------------------------

  /** The server skips. */
  autoSkip(): null {
    return null;
  }
  rewindTo(): boolean {
    return false;
  }
  rewindMove(): null {
    return null;
  }
  backToLastDecision(): null {
    return null;
  }
  forward(): boolean {
    return false;
  }
  /** Not known here, and never to be made up: see `gameId`. */
  get seed(): number {
    return unavailable('seed');
  }
  publicView(): never {
    return unavailable('publicView');
  }
  publicLog(): never {
    return unavailable('publicLog');
  }
  searchView(): never {
    return unavailable('searchView');
  }
  translate(): never {
    return unavailable('translate');
  }
  actionsSince(): never {
    return unavailable('actionsSince');
  }
}

/**
 * A game that was ended, by a player or an update, is not over by its rules, so the server's view of it
 * still asks for a move. Here it has the result and asks nothing.
 */
const ended = (snapshot: SeatSnapshot, { result }: Server<'over'>): SeatSnapshot =>
  snapshot.view.result
    ? snapshot
    : { ...snapshot, view: { ...snapshot.view, result, decision: null, actions: [] } };

/** The last move, told from any other: one made again after a rewind has another `intentId`. */
const lastMove = (moves: SeatSnapshot['log']['moves']): string =>
  JSON.stringify(moves.at(-1) ?? null);

const NOT_NOW: Reason = { text: 'Not available now.' };

function unavailable(what: string): never {
  throw new Error(`${what} is not available in a friend game.`);
}

/** The same for two actions that do the same thing, whoever built them. */
const keyOf = (a: Intent | Action): string =>
  JSON.stringify(a, (k, v: unknown) =>
    k === 'player' || k === 'intentId'
      ? undefined
      : v && typeof v === 'object' && !Array.isArray(v)
        ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => (x < y ? -1 : 1)))
        : v,
  );
