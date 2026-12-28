/**
 * The controller of a friend game. The server plays it: a move made here is sent, and shown when the
 * server's next position has it, as the other player's moves are. So there is no loop that acts, waits
 * for an AI or skips. Everything else (the log, the announcements, what the screen reads) is
 * `GameController`'s.
 *
 * To the base class the other seat is an 'ai' seat: a player who is not on this screen, whose moves are
 * told to this one, with a sentence for each of their turns.
 */
import type { Action, PlayerId } from '@optcg/engine';
import type { Card } from '@optcg/cards';
import { newIntentId, type Move, type Start } from '../session/index.ts';
import { GameController } from '../play/game/controller.ts';
import { MOVE_STOPPED, type Act, type RemoteSession } from './remote-session.ts';

const NOT_MADE = 'The game has moved on. Look again and choose.';

/** What the controller asks of the game's connection (friend-link.ts). */
export interface FriendHost {
  askRewind(): void;
  /** Who asked for the rewind that is happening. Null: it happened while this device was away. */
  readonly rewoundBy: 'me' | 'them' | null;
}

export class FriendController extends GameController {
  /** The position shown: how many actions it has, and its last move. */
  private shown: number;
  private last: Move | undefined;
  /** What the server did not take of what was sent, as already told; and the words for it. */
  private told: unknown = null;
  private words: string | null = null;
  private conceding = false;
  /** The refused concede its player was told of. */
  private refusedConcede: Act | null = null;
  private readonly unsubscribe: () => void;

  constructor(
    cards: Map<string, Card>,
    private readonly remote: RemoteSession,
    private readonly host: FriendHost,
    names: Record<PlayerId, string>,
  ) {
    super(cards, {} as Start, {
      mode: 'friend',
      friend: { session: remote },
      human: remote.seat,
      names,
      // Nothing reads these: there is no AI to play, to skip or to pace.
      tier: 'rookie',
      autoSkip: false,
      alwaysSkip: false,
      speed: 1,
    });
    this.shown = remote.actionCount;
    this.last = remote.log(remote.seat).moves.at(-1);
    this.unsubscribe = remote.subscribe(() => this.follow());
  }

  override dispose(): void {
    this.unsubscribe();
    super.dispose();
  }

  override get ended(): string | null {
    switch (this.remote.over?.reason) {
      case 'ended':
        return 'The game was ended. Nobody won.';
      case 'updated':
        return 'This game ended because the site was updated.';
      default:
        return null;
    }
  }
  override get picksKept(): boolean {
    return this.remote.picksKept;
  }
  get opponent(): string {
    return this.config.names[this.me === 'p1' ? 'p2' : 'p1'];
  }

  // -------------------------------------------------------------------------------------------
  // What the server says
  // -------------------------------------------------------------------------------------------

  /** Shows what is new. Called at every message. */
  private follow(): void {
    if (this.disposed) return;
    const { moves } = this.remote.log(this.me);
    const act = this.remote.unanswered;
    const latest = moves.at(-1);
    if (!this.goesOn(moves)) this.land();
    // A move of several acts is told once, when it is done.
    else if (
      this.remote.actionCount > this.shown &&
      !(act && latest?.player === this.me && latest.intentId === act.intentId)
    )
      this.show(moves);
    this.tell(moves);
    this.sendConcede();
    void this.pump();
  }

  /** Does this game go on from the position shown? After a rewind it has other moves, or fewer. */
  private goesOn(moves: readonly Move[]): boolean {
    const { last } = this;
    if (!last) return true;
    const same = moves.find((m) => m.start === last.start);
    return (
      !!same &&
      same.player === last.player &&
      same.intentId === last.intentId &&
      same.end >= last.end
    );
  }

  private show(moves: readonly Move[]): void {
    const before = this.shown;
    const fresh = moves.filter((m) => m.end > before);
    this.mark(moves);
    const byHand = fresh.filter((m) => !m.auto);
    if (new Set(byHand.map((m) => m.player + m.intentId)).size > 1)
      return this.catchUp(fresh[0]!.start, byHand);
    const actor = (byHand[0] ?? fresh[0])!.player;
    // The new acts can belong to a move that was told before: its line has changed.
    this.afterApply(before, actor, byHand.length === 0, Math.min(before, fresh[0]!.start));
  }

  /**
   * Several moves came at once: this device was away. The other player's are summed up, not played one
   * by one. This player made their own, so those are not told as news.
   */
  private catchUp(from: number, byHand: readonly Move[]): void {
    const theirs = new Set(byHand.filter((m) => m.player !== this.me).map((m) => m.intentId)).size;
    const spoken = this.logLines()
      .filter((l) => l.kind === 'move' && l.index >= from && l.actor !== this.me)
      .map((l) => this.spoken(l));
    this.recap = theirs > 0 && spoken.length > 0 ? spoken.slice(-6) : null;
    if (theirs > 0)
      this.say(
        `${theirs} ${theirs === 1 ? 'move' : 'moves'} while you were away. ${spoken.slice(-3).join(' ')}`,
      );
  }

  private mark(moves: readonly Move[]): void {
    this.shown = this.remote.actionCount;
    this.last = moves.at(-1);
  }

  /** The game went back. Nothing of what was picked, staged or shown before is left. */
  private land(): void {
    this.mark(this.remote.log(this.me).moves);
    this.landing++;
    this.restart();
    this.pendingPlay = null;
    this.activity = '';
    const by = this.host.rewoundBy;
    this.notify(
      by === 'me'
        ? 'Rewound to your last decision.'
        : by === 'them'
          ? `Rewound to ${this.opponent}’s last decision.`
          : 'The game went back to an earlier decision.',
    );
  }

  /** A short line above the decision panel, also spoken. */
  notify(text: string): void {
    this.toast = text;
    this.say(text);
    this.bump();
  }

  /** Says that a move was not made, or not to its end, where the screen says such things. */
  private tell(moves: readonly Move[]): void {
    const { lost, stopped, refusal } = this.remote;
    const what = lost ?? stopped;
    // A lost concede is made again instead.
    if (what === this.told || lost?.action.type === 'concede') return;
    this.told = what;
    // It was made after all, or another move is on its way.
    if (!what) {
      if (this.error === this.words) this.error = null;
      this.words = null;
      return;
    }
    const begun = !lost || moves.some((m) => m.player === this.me && m.intentId === lost.intentId);
    this.words = begun ? MOVE_STOPPED : `Your move was not made. ${refusal?.message ?? NOT_MADE}`;
    this.error = this.words;
    this.pendingPlay = null;
  }

  /** Instead of the base class's loop: the screen follows the server, so there is nothing to run. */
  override pump(): Promise<void> {
    if (this.disposed) return Promise.resolve();
    // (A die in the air, or a choice to be read: the screen follows when that is done.)
    this.settled = !this.held();
    if (!this.settled) {
      this.bump();
      return Promise.resolve();
    }
    if (this.remote.decider() === null) this.finish();
    else {
      if (this.remote.decider() === this.me && !this.remote.busy) this.announceDecision(this.me);
      this.bump();
    }
    return Promise.resolve();
  }

  // -------------------------------------------------------------------------------------------
  // What this player does
  // -------------------------------------------------------------------------------------------

  override get sending(): boolean {
    return this.remote.busy;
  }

  override act(action: Action, intentId?: string): boolean {
    return !this.remote.busy && super.act(action, intentId);
  }

  /** The session sends the move act by act, and stops where this class's base would (`stopped`). */
  override actSequence(
    actions: Action[],
    intentId = newIntentId(),
  ): { sent: number; paused: string | null } {
    if (this.remote.busy || !this.myDecision()) return { sent: 0, paused: null };
    this.recap = null;
    const r = this.remote.applyMove(this.me, actions, intentId);
    this.error = r.ok
      ? null
      : `That move couldn’t be applied. Nothing changed. (${r.error ?? 'unknown'})`;
    this.bump();
    return { sent: r.ok ? actions.length : 0, paused: null };
  }

  override concede(): void {
    this.conceding = true;
    this.error = null;
    this.sendConcede();
    this.bump();
  }

  /**
   * As soon as nothing else is on its way, and again if it did not reach the game: it may cross a move
   * of the other player, and its player means it whatever the position.
   */
  private sendConcede(): void {
    const { lost, over, refusal } = this.remote;
    if (over) this.conceding = false;
    // Refused itself, not a move before it: it would be again.
    if (
      refusal?.code === 'illegal' &&
      lost?.action.type === 'concede' &&
      lost !== this.refusedConcede
    ) {
      this.refusedConcede = lost;
      this.conceding = false;
      this.error = 'Your concede was not accepted. Try again.';
    }
    if (this.conceding && !this.remote.busy)
      this.remote.apply(this.me, { type: 'concede', player: this.me });
  }

  override canRewind(): boolean {
    return super.canRewind() && this.remote.decider() !== null;
  }
  /** Any rewind here is a question to the other player: may this one go back to their last decision? */
  override rewindMove(): boolean {
    this.host.askRewind();
    return false;
  }
  override backToMyLastDecision(): boolean {
    return this.rewindMove();
  }
  override rewindTo(): boolean {
    return this.rewindMove();
  }
  override forward(): void {}
  override skip(): void {}
  override togglePause(): void {}
}
