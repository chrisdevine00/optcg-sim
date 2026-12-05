/**
 * Board lessons for a deck's own lines (owner, 2026-12-05: "build them", the Franky lines the
 * training pages only described). A lesson is one fixed position on the real engine and an ordered
 * list of stages. Each stage narrows the engine's legal actions (`allowed` removes, it never adds:
 * no rule lives here) and says when it is done by reading the player's own view. The tutorial's
 * contract (tutorial/types.ts), with several stages on one board.
 */
import type { Action, ProjectedView, ScenarioSpec } from '@optcg/engine';

/** A card or zone the board lights for a stage. */
export type Lit = { card: string; side: 'me' | 'opp' } | { zone: 'stage' | 'hand'; side?: 'me' };

export interface LineStage {
  /** What to do, as one instruction. */
  prompt: string;
  /** Why: the reason the line goes this way. */
  why: string;
  /** Shown when the player tries something this stage does not teach. */
  blocked: string;
  allowed(action: Action, view: ProjectedView): boolean;
  done(view: ProjectedView): boolean;
  lit?: readonly Lit[];
}

export interface LineLesson {
  /** Stable id: the address (`/train/<deck>/lines/<id>`) and the saved progress key. */
  id: string;
  title: string;
  /** "Your turn 1, going second": when in a game the line comes up. */
  when: string;
  /** The position in a sentence, read before the first stage. */
  intro: string;
  /** What the line was worth, shown when the lesson is done. */
  outro: string;
  /** The cards the line needs: a list that runs none of one is told so. */
  cards: readonly string[];
  /** The combo this lesson teaches (train/combos.ts), where there is one. */
  combo?: string;
  scenario: Omit<ScenarioSpec, 'cards'>;
  /** The opponent attacks the Leader with its Leader on its turn (a defence lesson). */
  attacks?: boolean;
  /** Never skip a window: a defence lesson waits for the player at each one. */
  alwaysAsk?: boolean;
  /** True once the lesson cannot be finished from here: it starts over. */
  failed?(view: ProjectedView): boolean;
  stages: readonly LineStage[];
}
