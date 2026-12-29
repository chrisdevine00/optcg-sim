/**
 * One board lesson's state machine: its controller on the real engine, which stage the player is
 * on, the "Not yet" line and the restart. No React, so the unit tests drive it; `LineRoute` renders
 * it. It decides nothing about the game: a stage's `allowed` narrows the engine's own legal actions
 * (through `GameConfig.tutorial`) and `done` reads the player's own view.
 */
import { minimal, type AiTier } from '@optcg/ai';
import type { Card } from '@optcg/cards';
import type {
  Action,
  GameEvent,
  PlayerId,
  PlayerView,
  ProjectedView,
  SearchView,
} from '@optcg/engine';
import type { AiDecision } from '../play/game/ai-client.ts';
import { GameController, type AiPort, type GameConfig } from '../play/game/controller.ts';
import { inertCoachPort } from '../tutorial/runner.ts';
import { scriptedAction } from '../tutorial/scripted.ts';
import type { BoardLesson, FoeScript, LineStage } from './types.ts';

/**
 * The lesson's opponent: the tutorial's script (it ends its turn, or attacks the Leader once), with
 * one difference: it blocks when the engine offers it a Blocker. A lesson that takes a Blocker out
 * of the turn is only shown to work if the Blocker would otherwise have blocked.
 */
export function lineOpponentAction(view: PlayerView | SearchView, attacks: boolean): Action {
  if (view.decision?.kind === 'block') {
    const block = view.actions.find((a) => a.type === 'block' && a.blocker !== null);
    if (block) return block;
  }
  return scriptedAction(view, attacks ? 'attack-leader' : 'none');
}

/** A scene's opponent: it does what its script says, and otherwise ends its turn. */
export function foeAction(view: PlayerView | SearchView, foe: FoeScript): Action {
  const v = view as ProjectedView;
  const me = v.player;
  const you = me === 'p1' ? 'p2' : 'p1';
  const cards = (p: 'p1' | 'p2') => [...v.zones[p].leader, ...v.zones[p].characters];
  const power = (h: string | undefined) =>
    [...cards(me), ...cards(you)].find((c) => c.handle === h)?.power ?? 0;
  const kind = v.decision?.kind;
  const attack = v.battle ? power(v.battle.attacker) : 0;
  const target = v.battle?.blocker ?? v.battle?.target;
  const hits = attack >= power(target);
  if (kind === 'block') {
    const block = v.actions.find((a) => a.type === 'block' && a.blocker !== null);
    if (block && foe.blocks && hits) return block;
  }
  if (kind === 'counter' && foe.counters && hits) {
    const worth = (a: Action) =>
      a.type === 'counter' && a.target === target
        ? (v.zones[me].hand.find((c) => c.handle === a.card)?.counter ?? 0)
        : 0;
    const enough = v.actions
      .filter((a) => worth(a) > 0 && power(target) + worth(a) > attack)
      .sort((a, b) => worth(a) - worth(b))[0];
    if (enough) return enough;
  }
  if (kind === 'main')
    for (const { from, to } of foe.attacks ?? []) {
      const at = cards(you).find((c) => (to ? c.card === to : v.zones[you].leader.includes(c)));
      const go = v.actions.find(
        (a) =>
          a.type === 'attack' &&
          a.target === at?.handle &&
          cards(me).some((c) => c.handle === a.attacker && c.card === from),
      );
      if (go) return go;
    }
  return scriptedAction(view, 'none');
}

class LineOpponent implements AiPort {
  private n = 1;
  constructor(private readonly lesson: BoardLesson) {}
  planTurn() {
    return { id: this.n++, result: Promise.resolve() };
  }
  decide(view: PlayerView | SearchView, _tier: AiTier, _seed: number) {
    const decision: AiDecision = {
      action: this.lesson.foe
        ? foeAction(view, this.lesson.foe)
        : lineOpponentAction(view, !!this.lesson.attacks),
      explanation: minimal(
        'line-script',
        'This opponent follows a fixed script for the lesson; it is not choosing.',
      ),
      alternatives: [],
      ms: 0,
    };
    return { id: this.n++, result: Promise.resolve(decision) };
  }
  reveal() {}
  cancel() {}
  reset() {}
  terminate() {}
}

/** The battle that decided it: what the two cards had, from the engine's own Damage Step. */
export interface Duel {
  mine: number;
  theirs: number;
  /** The player's card attacked. */
  attacking: boolean;
  /** The attack hit. */
  hit: boolean;
}

/** Moves inside a battle, after its damage: they do not take the decision from it. */
const ENDING = new Set<Action['type']>(['block', 'endCounter', 'counter', 'done']);

/** The last battle, unless something else was done after it. */
export function lastDuel(
  actions: readonly Action[],
  eventsOf: (from: number) => readonly GameEvent[],
  me: PlayerId,
): Duel | null {
  for (let i = actions.length - 1; i >= 0; i--) {
    const at = eventsOf(i).findLast((e) => e.type === 'DamageStep');
    if (!at) {
      if (ENDING.has(actions[i]!.type)) continue;
      return null;
    }
    const by = eventsOf(0).findLast((e) => e.type === 'AttackDeclared')?.player;
    const attacking = by === me;
    const [a, t] = [Number(at.attackerPower), Number(at.targetPower)];
    return {
      mine: attacking ? a : t,
      theirs: attacking ? t : a,
      attacking,
      hit: at.attackerWins === true,
    };
  }
  return null;
}

/** "5000 against 7000: 2000 short." for the player's own attack that failed. */
export const shortBy = (d: Duel | null): number =>
  d && d.attacking && !d.hit ? d.theirs - d.mine : 0;

export interface LineRunnerOptions {
  cards: Map<string, Card>;
  lesson: BoardLesson;
  /** Called once, when the last stage is done. */
  onFinished?: () => void;
  /** Tests: shorter AI pacing. */
  speed?: GameConfig['speed'];
}

export class LineRunner {
  ctl!: GameController;
  /** The stage the player is on; `stages.length` once the lesson is done. */
  stage = 0;
  /** The "Not yet" line, or the "start over" line, shown until the next accepted action. */
  notice: string | null = null;
  private noticeAt: number | null = null;
  /** What the player's choice cost, once the aim is out of reach. The board waits for "Try again". */
  missed: string | null = null;
  /** The battle that decided it, where one did: the verdict's numbers. */
  duel: Duel | null = null;
  /** The tip is asked for. It stays for the tries after it. */
  tip = false;
  /** Bumps when the board is rebuilt (a restart), so the page remounts it. */
  attempt = 0;
  /** Bumps when focus should go to the lesson text. */
  focusSignal = 0;

  private listeners = new Set<() => void>();
  private version = 0;
  private offController: (() => void) | null = null;
  private disposed = false;

  constructor(private readonly o: LineRunnerOptions) {
    this.begin(null);
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  getVersion = () => this.version;
  private bump(): void {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  get lesson(): BoardLesson {
    return this.o.lesson;
  }
  get done(): boolean {
    return this.stage >= this.lesson.stages.length;
  }
  get current(): LineStage | null {
    return this.lesson.stages[this.stage] ?? null;
  }

  private begin(notice: string | null): void {
    this.offController?.();
    this.ctl?.dispose();
    this.stage = 0;
    this.notice = notice;
    this.noticeAt = null;
    this.missed = null;
    this.duel = null;
    this.attempt++;
    this.focusSignal++;
    const lesson = this.lesson;
    this.ctl = new GameController(
      this.o.cards,
      { scenario: lesson.scenario },
      {
        mode: 'ai',
        human: 'p1',
        names: { p1: 'You', p2: 'Ace & Newgate' },
        tier: 'rookie',
        autoSkip: !lesson.alwaysAsk,
        alwaysSkip: false,
        speed: this.o.speed ?? 2,
        aiCardIds: [],
        aiDeck: [],
        aiPort: () => new LineOpponent(lesson),
        coachPort: inertCoachPort,
        tutorial: {
          allow: (a: Action, v: ProjectedView) =>
            this.missed === null && !!this.current?.allowed(a, v),
          onBlocked: () => this.blocked(),
          onStray: () => this.blocked(),
          refusal: () => this.notice,
          endTurnHeld: 'not in this step',
        },
      },
    );
    this.offController = this.ctl.subscribe(() => this.check());
    this.ctl.start();
    this.ctl.announce(this.spoken());
    this.bump();
  }

  /** What a screen reader hears when the lesson or a stage starts. */
  spoken(): string {
    const s = this.current;
    if (!s) return this.lesson.outro;
    const n = `Step ${this.stage + 1} of ${this.lesson.stages.length}.`;
    return this.stage === 0
      ? `${this.lesson.title}. ${this.lesson.intro} ${n} ${s.prompt}`
      : `${n} ${s.prompt}`;
  }

  /** Called on every change of the game: stages are passed in order, as far as the view shows. */
  private check(): void {
    if (this.disposed || this.done || this.missed !== null) return;
    const v = this.ctl.view();
    let moved = false;
    while (!this.done && this.current!.done(v)) {
      this.stage++;
      moved = true;
    }
    if (moved) {
      this.notice = null;
      this.noticeAt = null;
      if (this.done) {
        this.duel = this.decided(true);
        this.o.onFinished?.();
        this.ctl.announce(
          `Lesson complete. ${this.against()}${this.lesson.won ?? this.lesson.outro}`,
        );
      } else this.ctl.announce(this.spoken());
      this.bump();
      return;
    }
    const missed = this.lesson.missed?.(v);
    if (missed) {
      this.missed = missed;
      this.duel = this.decided(false);
      this.notice = null;
      this.ctl.announce(`Not yet. ${this.against()}${missed} Try again.`);
      this.bump();
      return;
    }
    if (this.lesson.failed?.(v))
      this.begin('That line cannot be finished from there, so the position has started again.');
  }

  /** The deciding battle, where it says why: a hit of yours or theirs stopped, or the other way round. */
  private decided(good: boolean): Duel | null {
    const s = this.ctl.session;
    const d = lastDuel(s.actionsSince(0), (i) => s.eventsFrom(i, 'p1'), 'p1');
    return d && (d.attacking === d.hit) === good ? d : null;
  }
  private against(): string {
    const d = this.duel;
    if (!d) return '';
    const short = shortBy(d);
    return `${d.mine} against ${d.theirs}${short ? `: ${short} short` : ''}. `;
  }

  private blocked(): void {
    const s = this.current;
    if (!s?.blocked || this.missed !== null) return;
    this.notice = s.blocked;
    this.noticeAt = this.ctl.session.actionCount;
    this.ctl.announce(s.blocked);
    this.bump();
  }

  /** The notice goes away with the player's next accepted action. */
  settle(actionCount: number): void {
    if (this.notice === null) return;
    if (this.noticeAt === null) {
      this.noticeAt = actionCount;
      return;
    }
    if (actionCount > this.noticeAt) {
      this.notice = null;
      this.noticeAt = null;
      this.bump();
    }
  }

  /** Start the position again (the card's button). */
  restart(): void {
    this.begin(null);
  }

  showTip(): void {
    this.tip = true;
    this.ctl.announce(this.current?.why ?? '');
    this.bump();
  }

  dispose(): void {
    this.disposed = true;
    this.offController?.();
    this.ctl?.dispose();
  }
}
