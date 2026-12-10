/**
 * One board lesson's state machine: its controller on the real engine, which stage the player is
 * on, the "Not yet" line and the restart. No React, so the unit tests drive it; `LineRoute` renders
 * it. It decides nothing about the game: a stage's `allowed` narrows the engine's own legal actions
 * (through `GameConfig.tutorial`) and `done` reads the player's own view.
 */
import { minimal, type AiTier } from '@optcg/ai';
import type { Card } from '@optcg/cards';
import type { Action, PlayerView, ProjectedView, SearchView } from '@optcg/engine';
import type { AiDecision } from '../play/game/ai-client.ts';
import { GameController, type AiPort, type GameConfig } from '../play/game/controller.ts';
import { inertCoachPort } from '../tutorial/runner.ts';
import { scriptedAction } from '../tutorial/scripted.ts';
import type { LineLesson, LineStage } from './types.ts';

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

class LineOpponent implements AiPort {
  private n = 1;
  constructor(private readonly attacks: boolean) {}
  planTurn() {
    return { id: this.n++, result: Promise.resolve() };
  }
  decide(view: PlayerView | SearchView, _tier: AiTier, _seed: number) {
    const decision: AiDecision = {
      action: lineOpponentAction(view, this.attacks),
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

export interface LineRunnerOptions {
  cards: Map<string, Card>;
  lesson: LineLesson;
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

  get lesson(): LineLesson {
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
        aiPort: () => new LineOpponent(!!lesson.attacks),
        coachPort: inertCoachPort,
        tutorial: {
          allow: (a: Action, v: ProjectedView) => !!this.current?.allowed(a, v),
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
    if (this.disposed || this.done) return;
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
        this.o.onFinished?.();
        this.ctl.announce(`Lesson complete. ${this.lesson.outro}`);
      } else this.ctl.announce(this.spoken());
      this.bump();
      return;
    }
    if (this.lesson.failed?.(v))
      this.begin('That line cannot be finished from there, so the position has started again.');
  }

  private blocked(): void {
    const s = this.current;
    if (!s) return;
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

  dispose(): void {
    this.disposed = true;
    this.offController?.();
    this.ctl?.dispose();
  }
}
