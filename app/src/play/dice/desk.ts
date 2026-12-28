/**
 * Holds the game's screen to what the dice show. The engine knows a number as soon as it is rolled; here
 * the die is still in the air. Until it lies still its number, and all that follows from it, is not
 * shown, said or logged, and the game does not go on. The other player's choice of who goes first then
 * stays on the board until it has been read.
 */
import type { PlayerId, ProjectedView } from '@optcg/engine';
import type { GameController } from '../game/controller.ts';
import { diceAsk } from './words.ts';

/** How long the other player's choice stays, at 1×. */
const READ_MS = 2400;

const count = (v: ProjectedView): number =>
  (v.rolls ?? []).reduce((n, r) => n + Object.keys(r).length, 0);

/** The board as it was while they rolled: the hands are still in the decks. */
function noHands(v: ProjectedView): ProjectedView {
  const zones = { ...v.zones };
  for (const p of ['p1', 'p2'] as const) {
    const { hand, deck } = zones[p];
    const back = hand.map((c) => ({ ...c, card: null }));
    zones[p] = { ...zones[p], hand: [], deck: [...deck, ...back] };
  }
  return { ...v, zones };
}

export class DiceDesk {
  /** How many of the rolls have been seen to lie still. */
  still = 0;
  verdict: { by: PlayerId; first: PlayerId; view: ProjectedView } | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** What draws the dice, and lands them sooner. Null: nobody does, and every number shows at once. */
  private drawer: { hurry(): void } | null = null;
  /** Their words, for the side panel: the Play page has no room for them (scripts/bundle-budget.ts). */
  readonly ask = diceAsk;

  constructor(private readonly ctl: GameController) {
    this.reset();
  }

  draw(drawer: { hurry(): void } | null): void {
    const waited = this.inAir() > 0;
    this.drawer = drawer;
    this.reset();
    this.ctl.bump();
    if (waited) void this.ctl.pump();
  }

  /** Nothing is in the air, and nothing waits to be read. */
  reset(): void {
    clearTimeout(this.timer);
    this.verdict = null;
    this.still = count(this.now());
  }

  private now(): ProjectedView {
    return this.ctl.session.view(this.ctl.me);
  }

  /** Dice rolled and not yet seen to lie still. */
  inAir(): number {
    return this.drawer ? Math.max(0, count(this.now()) - this.still) : 0;
  }

  held(): boolean {
    return this.verdict !== null || this.inAir() > 0;
  }

  /** The first action that the log may not tell yet. (The rolls are a game's first actions.) */
  upTo(): number {
    return this.held() ? this.still : Infinity;
  }

  /** The board as far as the dice have told. */
  seen(v: ProjectedView): ProjectedView {
    if (this.verdict) return this.verdict.view;
    if (this.inAir() === 0) return v;
    const rolls = v.rolls!.map((r) => ({ ...r })).slice(0, Math.ceil(this.still / 2));
    if (this.still % 2 && rolls.length) delete rolls[rolls.length - 1]!.p2;
    const player: PlayerId = this.still % 2 ? 'p2' : 'p1';
    return { ...noHands(v), rolls, actions: [], decision: { kind: 'roll', player, prompt: '' } };
  }

  /** The first `n` dice lie still, as the screen shows them. */
  lies(n: number): void {
    if (n <= this.still) return;
    const from = this.still;
    this.still = n;
    const { ctl } = this;
    const lines = ctl.logLines().filter((l) => l.index >= from && l.index < n);
    const words = lines.map((l) => ctl.spoken(l));
    // (A friend may have chosen while the last die still rolled here.)
    const chose = this.inAir() === 0 && this.told(n);
    if (chose) words.push(chose);
    ctl.say(words.join(' '));
    ctl.bump();
    void ctl.pump();
  }

  /** Skip: the die lands now, or the choice has been read. */
  hurry(): void {
    if (!this.verdict) return this.drawer?.hurry();
    this.reset();
    this.ctl.bump();
    void this.ctl.pump();
  }

  /** Whether the other player chose, among the actions from `from` on: it is shown, and this says it. */
  told(from: number): string | null {
    const { ctl } = this;
    if (ctl.hotseat || ctl.watching) return null;
    const e = ctl.session
      .eventsFrom(from, ctl.me)
      .find((x) => x.type === 'FirstPlayerChosen' && x.chooser !== ctl.me);
    if (!e) return null;
    const by = e.chooser as PlayerId;
    const first = e.first as PlayerId;
    const decision = { kind: 'chooseFirst' as const, player: by, prompt: '' };
    this.verdict = { by, first, view: { ...noHands(this.now()), actions: [], decision } };
    clearTimeout(this.timer);
    this.timer = setTimeout(
      () => this.hurry(),
      READ_MS * Math.min(1.5, Math.max(0.6, ctl.scale())),
    );
    const [a, b] = first === by ? ['first', 'second'] : ['second', 'first'];
    return `${ctl.config.names[by]} goes ${a}. You go ${b}.`;
  }
}
