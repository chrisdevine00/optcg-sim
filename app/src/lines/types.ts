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

/** What a lesson's opponent does; it picks only from the actions the engine offers its seat. */
export interface FoeScript {
  /** Its attacks, in order, by card id; at the player's Leader unless it says otherwise. */
  attacks?: readonly { from: string; to?: string }[];
  /** It blocks an attack that would hit. */
  blocks?: boolean;
  /** It stops an attack that would hit when one card from its hand is enough, with the smallest. */
  counters?: boolean;
}

/** A position played on the real engine: a deck's line, or a lesson's scene. */
export interface BoardLesson {
  /** Stable id: part of the address and of the saved progress key. */
  id: string;
  title: string;
  /** The position in a sentence, read before the first stage. */
  intro: string;
  /** What the line was worth, shown when the lesson is done. */
  outro: string;
  /** What the board does not show, said beside the aim. */
  fact?: string | undefined;
  /** What did it, in a few words: `outro` is then a press away. */
  won?: string;
  scenario: Omit<ScenarioSpec, 'cards'>;
  /** The opponent attacks the Leader with its Leader on its turn (a defence lesson). */
  attacks?: boolean;
  /** The opponent's own script, in place of `attacks`. */
  foe?: FoeScript;
  /** Never skip a window: a defence lesson waits for the player at each one. */
  alwaysAsk?: boolean;
  /** True once the lesson cannot be finished from here: it starts over. */
  failed?(view: ProjectedView): boolean;
  /**
   * What a choice cost, once the aim is out of reach: it is said, the board is left as it is to be
   * looked at, and the player tries again.
   */
  missed?(view: ProjectedView): string | null;
  stages: readonly LineStage[];
}

export interface LineLesson extends BoardLesson {
  /** "Your turn 1, going second": when in a game the line comes up. */
  when: string;
  /** The cards the line needs: a list that runs none of one is told so. */
  cards: readonly string[];
  /** The combo this lesson teaches (train/combos.ts), where there is one. */
  combo?: string;
}
