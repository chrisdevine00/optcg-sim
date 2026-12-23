/**
 * One friend game on this device, from the first `hello` until its screen closes: the connection, the
 * session and the controller, and what the two players' connections have to say to this one (`banner`).
 * `FriendGame` shows it.
 */
import type { Card } from '@optcg/cards';
import type { CardId, DeckSpec, PlayerId } from '@optcg/engine';
import type { GameClientMsg, GameServerMsg } from '../../../server/src/protocol.ts';
import { leadersOf } from '../play/review/restore.ts';
import { loadCards } from '../play/setup/decks.ts';
import { FriendController, type FriendHost } from './friend-controller.ts';
import { GameSocket } from './game-socket.ts';
import { MIRROR_FILL } from './mirror.ts';
import { reload } from './reload.ts';
import { RemoteSession, type Act } from './remote-session.ts';

/** A player may end the game when the other has let them wait this long (server/src/timing.ts). */
const PATIENCE_MS = 180_000;
/** After the server says that it is too early to end the game: when to offer it again. */
const TOO_EARLY_MS = 30_000;
/** An answer slower than this is worth a word. */
const SLOW_MS = 1000;
/** A position is shown without its cards' data rather than later than this. */
const LOAD_MS = 5000;
/** After `hello` is answered, an ask to rewind that is still open is told again at once. */
const STILL_ASKED_MS = 500;
/** A message is answered by now. */
const CROSSED_MS = 10_000;
/**
 * A room that is still waiting for a deck says nothing to `hello`, and one with a game answers it. This
 * long without a word means the first. A slow answer still brings the game: it only comes later.
 */
export const QUIET_MS = 1000;
/** Refused with `over` when they cross the end of the game. */
const OF_THE_GAME: ReadonlySet<string> = new Set(['act', 'rewind-ask', 'rewind-answer']);

export interface FriendLinkOptions {
  /** The server's origin, `https://…`. */
  url: string;
  token: string;
  stamp: Extract<GameClientMsg, { t: 'hello' }>['stamp'];
  gameId: string;
  /** The other player, for the time before the game says so itself. */
  rival?: string | undefined;
  /** This player's seat, if this device knows it from before: a finished game may come without a position. */
  seat?: PlayerId | undefined;
  /** This device has seen the game before, so it is not one that waits for decks. */
  started?: boolean | undefined;
  /** Both players asked for a rematch: the new game's id. */
  onRematch: (gameId: string) => void;
  /** The cards known so far; more are added as the game shows them. */
  cards?: Map<string, Card>;
  /** Tests: where cards come from. */
  load?: (ids: string[]) => Promise<ReadonlyMap<string, Card>>;
}

export interface Banner {
  text: string;
  buttons: { label: string; primary?: boolean; run: () => void }[];
}

/** Every card number in a value. */
const cardIds = (x: unknown): string[] => [
  ...new Set(JSON.stringify(x).match(/(?<=")[A-Z]+\d*-\d{3}(?=")/g)),
];

export class FriendLink implements FriendHost {
  readonly socket = new GameSocket();
  readonly cards: Map<string, Card>;
  session: RemoteSession | null = null;
  ctl: FriendController | null = null;
  /** An act has been on its way for longer than an answer takes. */
  slow = false;
  rewoundBy: 'me' | 'them' | null = null;
  version = 0;

  /** This player's deck went to the server, which has not refused it. */
  deckSent = false;
  /** Why the server did not take the deck, in its words. */
  deckRefused: string | null = null;
  /** How the game ended. It can be all there is: after an update the server may have no position to show. */
  over: Extract<GameServerMsg, { t: 'over' }> | null = null;
  /** Who called the game off before it started. */
  cancelled: 'me' | 'them' | null = null;

  private readonly listeners = new Set<() => void>();
  private onRematch: (gameId: string) => void;
  /** An ask to go back is on its way. Once it is open, `session.ownRewindAsk` says so. */
  private asked = false;
  /** The other player's ask was answered here; the server has not said so yet. */
  private answered = false;
  /** This player called it off before the start; the server has not said so yet. */
  private ending = false;
  /** The room did not answer `hello`: there is no game yet. */
  private quiet = false;
  private quietTimer: ReturnType<typeof setTimeout> | undefined;
  private rematch: 'asked' | 'busy' | null = null;
  /** The new game that was handed on: it is told again after a reconnect. */
  private handedOn: string | null = null;
  /** Until then a refusal with `over` can be about a message that crossed the end of the game. */
  private crossedUntil = 0;
  /** The act that was unanswered when this connection's `hello` was answered. */
  private held: Act | null = null;
  /** The deck to send, until the game starts. */
  private deck: Extract<GameClientMsg, { t: 'deck' }> | null = null;
  /** The server's clock against this device's. */
  private skew = 0;
  /** No offer to end the game before this, by the server's clock. */
  private patientUntil = 0;
  /** An act that was on its way when the connection was lost. */
  private resend: Act | null = null;
  private waitTimer: ReturnType<typeof setTimeout> | undefined;
  private slowTimer: ReturnType<typeof setTimeout> | undefined;
  private slowAct: Act | null = null;
  private askTimer: ReturnType<typeof setTimeout> | undefined;
  /** The ask to rewind was open when the connection was lost. */
  private askInDoubt = false;
  /** Messages behind one whose cards are being loaded. */
  private queue: (GameServerMsg | 'greeted')[] | null = null;

  constructor(private readonly options: FriendLinkOptions) {
    this.onRematch = options.onRematch;
    this.cards = options.cards ?? new Map<string, Card>();
    this.socket.on({
      greeted: () => {
        // It is sent again, and may be what the server fails on: then the pauses must grow.
        this.held = this.session?.unanswered ?? null;
        this.socket.unsettled = this.held !== null;
        this.take('greeted');
      },
      message: (msg) => this.take(msg),
      status: () => {
        clearTimeout(this.quietTimer);
        if (this.socket.status === 'open') {
          // Not both: with this deck the game could start.
          if (this.ending) this.postCancel();
          else this.postDeck();
          this.quietTimer = setTimeout(() => {
            this.quiet = true;
            this.changed();
          }, QUIET_MS);
        }
        // The room is gone, as this player wanted: only the answer was lost.
        if (this.ending && this.socket.refused?.code === 'over') this.cancelled = 'me';
        this.changed();
      },
    });
  }

  get gameId(): string {
    return this.options.gameId;
  }

  /** Connects. After `close` too: what is known of the game is kept. */
  open(): void {
    const { url, gameId, token, stamp } = this.options;
    const origin = url.replace(/^http/, 'ws').replace(/\/$/, '');
    this.socket.connect(`${origin}/game/${encodeURIComponent(gameId)}`, token, stamp);
  }

  close(): void {
    this.socket.close();
    clearTimeout(this.quietTimer);
    clearTimeout(this.waitTimer);
    clearTimeout(this.slowTimer);
    clearTimeout(this.askTimer);
    this.slowAct = null;
  }

  /** Whom to tell of a rematch from now on. */
  handOnTo(onRematch: (gameId: string) => void): void {
    this.onRematch = onRematch;
  }

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getVersion = (): number => this.version;

  private changed(): void {
    if (this.held && this.session?.unanswered !== this.held) {
      this.held = null;
      this.socket.settled();
    }
    this.watchAct();
    this.watchWait();
    this.version++;
    for (const fn of this.listeners) fn();
  }

  // -------------------------------------------------------------------------------------------
  // What comes in
  // -------------------------------------------------------------------------------------------

  /** One at a time, in order: a message waits for the data of the cards it needs. */
  private take(msg: GameServerMsg | 'greeted'): void {
    if (this.queue) {
      this.queue.push(msg);
      return;
    }
    const missing = (
      msg !== 'greeted' && msg.t === 'state'
        ? [MIRROR_FILL, ...cardIds(msg.snapshot)]
        : // With no position there is only the record, which names the two Leaders.
          msg !== 'greeted' && msg.t === 'over' && !this.session
          ? Object.values(leadersOf(msg.record))
          : []
    ).filter((id) => !this.cards.has(id));
    if (missing.length === 0) return this.handle(msg);
    const next: (GameServerMsg | 'greeted')[] = [];
    this.queue = next;
    const done = () => {
      // Once: it was shown without its cards already, and a later position may be waiting now.
      if (this.queue !== next) return;
      this.queue = null;
      this.handle(msg);
      for (const m of next) this.take(m);
    };
    const late = setTimeout(done, LOAD_MS);
    (this.options.load ?? loadCards)(missing)
      .then(
        (found) => {
          found.forEach((card, id) => this.cards.set(id, card));
          // Too late for its own position, which is shown without them.
          if (this.queue !== next && found.size > 0) this.session?.cardsCame();
        },
        // Its name and numbers are missing then, and the next position tries again.
        () => undefined,
      )
      .then(() => {
        clearTimeout(late);
        done();
      })
      .catch((e: unknown) => console.error('[friends]', e));
  }

  private handle(msg: GameServerMsg | 'greeted'): void {
    if (msg === 'greeted') {
      clearTimeout(this.quietTimer);
      this.quiet = false;
      this.onGreeted();
    } else {
      this.before(msg);
      const landing = this.ctl?.landing;
      if (msg.t === 'state' && !this.session) this.start(msg);
      else this.session?.receive(msg);
      // Only if this answer to `hello` did not settle it (and not one sent since).
      if (msg.t === 'state' && this.resend) {
        if (this.session?.unanswered === this.resend) this.post(this.resend);
        this.resend = null;
      }
      if (msg.t === 'state' && this.askInDoubt) {
        // The game went back while this device was away: the ask was answered.
        if (this.ctl?.landing !== landing) this.asked = this.askInDoubt = false;
        else this.watchAsk();
      }
    }
    this.changed();
  }

  /** `hello` was answered on a new connection, and what still holds is told again after it. */
  private onGreeted(): void {
    // Kept as it is until the server has had time to say that it is still open.
    this.askInDoubt = this.asked || !!this.session?.ownRewindAsk;
    this.asked = this.askInDoubt;
    this.crossedUntil = 0;
    this.answered = false;
    this.rewoundBy = null;
    this.resend = this.session?.unanswered ?? null;
    this.session?.reconnected();
    if (this.rematch === 'asked') this.post({ t: 'rematch' });
  }

  /** An ask that is not told again is not open: it was lost, or answered or overtaken meanwhile. */
  private watchAsk(): void {
    clearTimeout(this.askTimer);
    this.askTimer = setTimeout(() => {
      if (!this.askInDoubt || !this.socket.greeted) return;
      this.askInDoubt = false;
      this.asked = false;
      this.ctl?.notify('Your request to rewind didn’t go through.');
      this.changed();
    }, STILL_ASKED_MS);
  }

  private before(msg: GameServerMsg): void {
    switch (msg.t) {
      case 'state':
        // Theirs is off once the game moved on. This player's may still be on its way: only the
        // server knows whether it came before the move or after it, and it says so.
        if (this.session && msg.snapshot.actionCount !== this.session.actionCount)
          this.answered = false;
        break;
      case 'waiting':
        this.skew = msg.now - Date.now();
        break;
      case 'rewind-asked':
        this.answered = false;
        this.askInDoubt = false;
        // One at a time: if theirs is open, this player's is not. If it is this player's, it has come.
        this.asked = false;
        break;
      case 'rewind-answered': {
        const mine = !!this.session?.ownRewindAsk;
        this.rewoundBy = msg.accept ? (mine ? 'me' : 'them') : null;
        // A move of one's own withdraws it.
        if (mine && !msg.accept && !this.session?.unanswered)
          this.ctl?.notify(`${this.name} did not agree to the rewind.`);
        this.answered = false;
        break;
      }
      case 'refused':
        if (msg.code === 'no-rewind') {
          this.asked = false;
          this.ctl?.notify('There is nothing to go back to yet.');
        } else if (msg.code === 'bad-deck') {
          this.deck = null;
          this.deckSent = false;
          this.deckRefused = msg.message;
          this.quiet = true;
        } else if (msg.code === 'over') this.onRefusedOver(msg);
        else if (msg.code === 'not-yet') this.patientUntil = this.serverNow() + TOO_EARLY_MS;
        else if (msg.code === 'busy') this.rematch = 'busy';
        break;
      case 'over':
        this.over = msg;
        this.deck = null;
        this.asked = false;
        this.askInDoubt = false;
        break;
      case 'cancelled':
        this.cancelled = this.ending ? 'me' : 'them';
        this.deck = null;
        break;
      case 'rematch-ready':
        if (msg.game === this.handedOn) break;
        this.handedOn = msg.game;
        this.onRematch(msg.game);
        break;
    }
  }

  /**
   * On a connection that was good: the server has deleted the room. Unless it refuses something that
   * was on its way when the game ended, which is no news.
   */
  private onRefusedOver(msg: Extract<GameServerMsg, { t: 'refused' }>): void {
    if (!this.over || Date.now() > this.crossedUntil) this.socket.stop(msg);
  }

  /** The first position tells the seat. */
  private start(msg: Extract<GameServerMsg, { t: 'state' }>): void {
    const { gameId, token, stamp } = this.options;
    const session = new RemoteSession(
      (id) => this.cards.get(id),
      msg.seat,
      (m) => this.post(m),
      {
        id: gameId,
        hello: { t: 'hello', token, stamp },
      },
    );
    session.receive(msg);
    this.session = session;
    this.deck = null;
    this.ending = false;
    this.ctl = new FriendController(this.cards, session, this, msg.snapshot.names);
    session.subscribe(() => this.changed());
    this.ctl.start();
  }

  /**
   * To the game, if it listens: not before `hello` is answered. An act that does not go is sent when it
   * is (`resend`), and `hello` is sent then anyway.
   */
  private post(msg: GameClientMsg): boolean {
    if (!this.socket.greeted) return false;
    if (OF_THE_GAME.has(msg.t)) this.crossedUntil = Date.now() + CROSSED_MS;
    return this.socket.send(msg);
  }

  // -------------------------------------------------------------------------------------------
  // What this player asks for
  // -------------------------------------------------------------------------------------------

  askRewind(): void {
    const { session } = this;
    if (!session || session.over || this.asked || session.ownRewindAsk) return;
    // There is one at a time, and theirs is open: this player answers it.
    if (session.rewindAsked) return;
    if (!this.socket.greeted) return;
    this.asked = true;
    session.askRewind();
  }

  answerRewind(accept: boolean): void {
    // A move on its way withdraws the question, so an answer would be about nothing.
    if (!this.session?.rewindAsked || this.answered || this.session.unanswered) return;
    if (!this.post({ t: 'rewind-answer', accept })) return;
    this.answered = true;
    this.changed();
  }

  askRematch(): void {
    this.rematch = 'asked';
    this.post({ t: 'rematch' });
    this.changed();
  }

  /** This player leaves the result screen and has the game: the server need not keep it for them. */
  tellSaved(): void {
    if (this.over) this.post({ t: 'saved' });
  }

  keepWaiting(): void {
    this.patientUntil = this.serverNow() + PATIENCE_MS;
    this.changed();
  }

  /**
   * Before the start it calls the game off, and says so again after a reconnect until the server has
   * heard it. After the start the server allows it after a long wait.
   */
  endGame(): void {
    if (this.session) this.post({ t: 'end' });
    else if (this.postCancel()) this.ending = true;
  }
  /**
   * A room without a game does not answer `hello`, but it listens. `unstarted`: this device cannot know
   * that the game has not begun, only that it has not heard so. The server does.
   */
  private postCancel(): boolean {
    return this.socket.send({ t: 'end', unstarted: true });
  }

  /**
   * This player's deck, for a game that has not started. It goes as soon as there is a connection, and
   * again after each reconnect until the game starts: the server says nothing about a legal deck, and
   * takes the same one twice. `deckRefused` says why it did not take one; send another then.
   */
  sendDeck(deck: DeckSpec, pool?: CardId[]): void {
    if (this.session || this.over) return;
    this.deck = { t: 'deck', deck, ...(pool ? { pool } : {}) };
    this.deckSent = false;
    this.deckRefused = null;
    // A deck after all. A cancel already said on this connection still holds.
    if (this.socket.status !== 'open') this.ending = false;
    this.postDeck();
    this.changed();
  }
  private postDeck(): void {
    if (this.deck && this.socket.send(this.deck)) this.deckSent = true;
  }

  /** There is no game yet: at least one of the two decks is missing. */
  get waitsForDecks(): boolean {
    const { session, over, cancelled, socket } = this;
    if (this.options.started || session || over || cancelled) return false;
    return this.quiet && socket.status !== 'stopped';
  }
  /** This player's deck is missing. One is chosen at a time: not while the server has another. */
  get choosing(): boolean {
    return this.waitsForDecks && this.deck === null;
  }

  // -------------------------------------------------------------------------------------------
  // Time
  // -------------------------------------------------------------------------------------------

  private serverNow(): number {
    return Date.now() + this.skew;
  }
  /** From when the game may be ended, by the server's clock. */
  private get endableAt(): number {
    return Math.max((this.session?.waiting?.since ?? 0) + PATIENCE_MS, this.patientUntil);
  }

  private watchWait(): void {
    clearTimeout(this.waitTimer);
    if (!this.session?.waiting) {
      this.patientUntil = 0;
      return;
    }
    const left = this.endableAt - this.serverNow();
    if (left > 0) this.waitTimer = setTimeout(() => this.changed(), left);
  }

  private watchAct(): void {
    const act = this.session?.unanswered ?? null;
    if (act === this.slowAct) return;
    this.slowAct = act;
    this.slow = false;
    clearTimeout(this.slowTimer);
    if (act)
      this.slowTimer = setTimeout(() => {
        this.slow = true;
        this.changed();
      }, SLOW_MS);
  }

  // -------------------------------------------------------------------------------------------
  // What there is to say
  // -------------------------------------------------------------------------------------------

  /** The other player. */
  get name(): string {
    const { session } = this;
    const other: PlayerId = session?.seat === 'p1' ? 'p2' : 'p1';
    return session?.names?.[other] ?? this.options.rival ?? 'the other player';
  }

  /** The server has nothing more to say of this game to this device, ever. */
  get gone(): boolean {
    const { status, refused } = this.socket;
    return status === 'stopped' && refused?.code !== 'update-required';
  }

  /** How a game ended that comes without a position: its board and its result screen can't say it. */
  private endWords({ reason, result }: Extract<GameServerMsg, { t: 'over' }>): string {
    if (reason === 'updated') return 'This game ended because the site was updated.';
    const { seat } = this.options;
    const how =
      reason === 'ended'
        ? 'The game was ended. Nobody won.'
        : !('winner' in result)
          ? 'This game was a draw.'
          : !seat
            ? 'This game is over.'
            : result.winner === seat
              ? `You won this game against ${this.name}.`
              : `You lost this game to ${this.name}.`;
    return `${how} The site was updated since, so the final board can’t be shown.`;
  }

  /** The one line about the two connections that matters most now, and what can be done about it. */
  get banner(): Banner | null {
    const { session, socket } = this;
    const say = (text: string, buttons: Banner['buttons'] = []): Banner => ({ text, buttons });
    if (this.cancelled) return say('This game was canceled.');
    if (socket.status === 'stopped') {
      const { code, message } = socket.refused!;
      if (code === 'update-required')
        return say(this.over ? 'Update for a rematch' : 'Update to keep playing', [
          { label: 'Reload', primary: true, run: reload },
        ]);
      if (code !== 'over') return say(message);
      if (this.over) return say('This game is closed, so there is no rematch.');
      return say(
        this.options.started && !session
          ? 'This game is over, and its result isn’t kept anymore.'
          : 'This game is over.',
      );
    }
    if (socket.status === 'lost' || (session && !socket.greeted))
      return say('Connection lost. Trying to reconnect…');
    if (this.over) {
      if (this.rematch === 'asked') return say(`Waiting for ${this.name}…`);
      const again = { label: 'Rematch', primary: true, run: () => this.askRematch() };
      if (!session)
        return say(
          `${this.endWords(this.over)}${this.rematch === 'busy' ? ' The other player can’t play right now.' : ''}`,
          [again],
        );
      return this.rematch === 'busy' ? say(`${this.name} can’t play right now.`) : null;
    }
    // The page has the decks to choose from.
    if (this.choosing) return null;
    if (!session)
      return say(this.waitsForDecks ? `Waiting for ${this.name} to pick a deck…` : 'Connecting…');
    if (session.rewindAsked && !this.answered)
      return say(`${this.name} asks to rewind to their last decision.`, [
        { label: 'Allow', primary: true, run: () => this.answerRewind(true) },
        { label: 'Decline', run: () => this.answerRewind(false) },
      ]);
    const { waiting } = session;
    const endable = !!waiting && this.serverNow() >= this.endableAt;
    const asked = this.asked || session.ownRewindAsk;
    if (waiting && (!waiting.connected || endable || !asked))
      return say(
        waiting.connected
          ? `Waiting for ${this.name}…`
          : `${this.name} is disconnected. Waiting for them to come back…`,
        endable
          ? [
              { label: 'Keep waiting', primary: true, run: () => this.keepWaiting() },
              { label: 'End game', run: () => this.endGame() },
            ]
          : [],
      );
    if (asked) return say(`You asked ${this.name} to rewind to your last decision.`);
    return this.slow ? say('Sending your move…') : null;
  }
}
