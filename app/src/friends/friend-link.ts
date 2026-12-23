/**
 * One friend game on this device, from the first `hello` until its screen closes: the connection, the
 * session and the controller, and what the two players' connections have to say to this one (`banner`).
 * `FriendGame` shows it.
 */
import type { Card } from '@optcg/cards';
import type { CardId, DeckSpec, PlayerId } from '@optcg/engine';
import type { GameClientMsg, GameServerMsg } from '../../../server/src/protocol.ts';
import { applyUpdate, waitingUpdate } from '../update/updates.ts';
import { loadCards } from '../play/setup/decks.ts';
import { FriendController, type FriendHost } from './friend-controller.ts';
import { GameSocket } from './game-socket.ts';
import { MIRROR_FILL } from './mirror.ts';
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
/** Refused with `over` when they cross the end of the game. */
const OF_THE_GAME: ReadonlySet<string> = new Set(['act', 'rewind-ask', 'rewind-answer']);

export interface FriendLinkOptions {
  /** The server's origin, `https://…`. */
  url: string;
  token: string;
  stamp: Extract<GameClientMsg, { t: 'hello' }>['stamp'];
  gameId: string;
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

  private readonly listeners = new Set<() => void>();
  private onRematch: (gameId: string) => void;
  /** Set when the screen's own last ask to go back was not answered yet. */
  private asked = false;
  /** The other player's ask was answered here; the server has not said so yet. */
  private answered = false;
  /** The end of a game this device never saw a position of. */
  private over = false;
  private cancelled = false;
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
        if (this.socket.status === 'open') this.postDeck();
        this.changed();
      },
    });
  }

  /** Connects. After `close` too: what is known of the game is kept. */
  open(): void {
    const { url, gameId, token, stamp } = this.options;
    const origin = url.replace(/^http/, 'ws').replace(/\/$/, '');
    this.socket.connect(`${origin}/game/${encodeURIComponent(gameId)}`, token, stamp);
  }

  close(): void {
    this.socket.close();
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

  /** One at a time, in order: a position waits for the data of the cards it names. */
  private take(msg: GameServerMsg | 'greeted'): void {
    if (this.queue) {
      this.queue.push(msg);
      return;
    }
    const missing =
      msg !== 'greeted' && msg.t === 'state'
        ? [MIRROR_FILL, ...cardIds(msg.snapshot)].filter((id) => !this.cards.has(id))
        : [];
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
    if (msg === 'greeted') this.onGreeted();
    else {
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
        // Asking to go back is off once the game moved on.
        if (this.session && msg.snapshot.actionCount !== this.session.actionCount) {
          // (After a reconnect, `watchAsk` still has a word about it.)
          if (!this.askInDoubt) this.asked = false;
          this.answered = false;
        }
        break;
      case 'waiting':
        this.skew = msg.now - Date.now();
        break;
      case 'rewind-asked':
        this.answered = false;
        this.askInDoubt = false;
        // One at a time: if theirs is open, this player's is not.
        if (msg.by !== this.ownName) this.asked = false;
        break;
      case 'rewind-answered': {
        const mine = this.asked || !!this.session?.ownRewindAsk;
        this.rewoundBy = msg.accept ? (mine ? 'me' : 'them') : null;
        // A move of one's own withdraws it.
        if (mine && !msg.accept && !this.session?.unanswered)
          this.ctl?.notify(`${this.name} did not agree to the rewind.`);
        this.asked = false;
        this.askInDoubt = false;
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
        } else if (msg.code === 'over') this.onRefusedOver(msg);
        else if (msg.code === 'not-yet') this.patientUntil = this.serverNow() + TOO_EARLY_MS;
        else if (msg.code === 'busy') this.rematch = 'busy';
        break;
      case 'over':
        this.over = true;
        this.deck = null;
        this.asked = false;
        this.askInDoubt = false;
        break;
      case 'cancelled':
        this.cancelled = true;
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

  keepWaiting(): void {
    this.patientUntil = this.serverNow() + PATIENCE_MS;
    this.changed();
  }

  /** Before the start it calls the game off; after it, the server allows it after a long wait. */
  endGame(): void {
    // A room without a game does not answer `hello`, but it listens.
    if (this.session) this.post({ t: 'end' });
    else this.socket.send({ t: 'end' });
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
    this.postDeck();
    this.changed();
  }
  private postDeck(): void {
    if (this.deck && this.socket.send(this.deck)) this.deckSent = true;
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

  private get ownName(): string | undefined {
    return this.session?.names?.[this.session.seat];
  }
  /** The other player. */
  get name(): string {
    const { session } = this;
    const other: PlayerId = session?.seat === 'p1' ? 'p2' : 'p1';
    return session?.names?.[other] ?? 'the other player';
  }

  /** The one line about the two connections that matters most now, and what can be done about it. */
  get banner(): Banner | null {
    const { session, socket } = this;
    const say = (text: string, buttons: Banner['buttons'] = []): Banner => ({ text, buttons });
    if (this.cancelled) return say('This game was canceled.');
    if (socket.status === 'stopped') {
      const { code, message } = socket.refused!;
      if (code === 'update-required')
        return say('Update to keep playing', [{ label: 'Reload', primary: true, run: reload }]);
      if (code !== 'over') return say(message);
      return say(this.over ? 'This game is closed, so there is no rematch.' : 'This game is over.');
    }
    if (socket.status === 'lost' || (session && !socket.greeted))
      return say('Connection lost. Trying to reconnect…');
    if (this.over) {
      if (this.rematch === 'asked') return say(`Waiting for ${this.name}…`);
      const again = { label: 'Rematch', primary: true, run: () => this.askRematch() };
      if (!session)
        return say(
          `This game ended because the site was updated.${this.rematch === 'busy' ? ' The other player can’t play right now.' : ''}`,
          [again],
        );
      return this.rematch === 'busy' ? say(`${this.name} can’t play right now.`) : null;
    }
    if (!session)
      return say(
        socket.status === 'open' && !socket.greeted ? 'Waiting for both decks…' : 'Connecting…',
      );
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

/** Gets the new build: the one already waiting, or whatever the site has now. */
function reload(): void {
  if (waitingUpdate()) applyUpdate();
  else window.location.reload();
}
