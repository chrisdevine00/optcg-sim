/** Board interaction modes (board.md §4.2, accessibility.md §3.2). */
import type { ComboNow } from '../../train/combos.ts';
import type { Card } from '@optcg/cards';
import type { Action, PlayerId, ProjectedView, ViewCard } from '@optcg/engine';
import type { Layout } from '../board/layout.ts';
import type { GameController } from './controller.ts';
import type { Legal } from './legal.ts';
import type { Names } from './text.ts';

export type UiMode =
  | { kind: 'idle' }
  /** A source is selected; its action bar is on the card (board.md §4.2, PD-9). */
  | { kind: 'selected'; handle: string }
  /** Targeting: the attacker's legal targets are lit (attack is an attacker's default action). */
  | { kind: 'target'; attacker: string }
  /** Attack confirm: the battle panel shows the preview; Enter or a second click commits. */
  | { kind: 'confirm'; attacker: string; target: string }
  /** DON!! mode: each click on a lit card gives 1 DON!!. */
  | { kind: 'don' }
  /** Count mode: give N DON!! to one card (keyboard path, accessibility §3.6). */
  | { kind: 'count'; target: string; n: number };

/** The defence planner's staged items (flows F6). */
export interface Staging {
  blocker: string | null;
  counters: { card: string; target: string }[];
}

export const NO_STAGING: Staging = { blocker: null, counters: [] };

export interface G {
  ctl: GameController;
  view: ProjectedView;
  me: PlayerId;
  opp: PlayerId;
  L: Layout;
  legal: Legal;
  cards: ReadonlyMap<string, Card>;
  names: Names;
  mine: boolean;
  ui: UiMode;
  setUi: (m: UiMode) => void;
  staging: Staging;
  setStaging: (s: Staging) => void;
  picks: string[];
  setPicks: (p: string[]) => void;
  /** Send one action for the screen's player. */
  act: (a: Action, intentId?: string) => void;
  cardOf: (handle: string) => {
    card: Card | undefined;
    /** The engine's current Counter, else the printed one. */
    counter: number | null;
    /** What playing it from hand costs now (the engine's play cost), else its cost. */
    playCost: number | null;
    power: number | null;
    owner: PlayerId;
    zone: string;
  } | null;
  nameOf: (handle: string) => string;
  /**
   * The decision's prompt is on the board, beside the card or zone it concerns, and the rail
   * keeps the log and End turn (owner, 2026-12-09; D2). Its body is then the compact one.
   */
  floating?: boolean;
  /**
   * The cards an effect shows this player to choose from, put in order or just read (a search, a
   * trash).
   */
  looked: readonly ViewCard[];
  /** The opening hand (or the new hand) is a spread on the board with its answers under it. */
  openingSpread?: boolean;
  whyText: (text: string | null) => void;
  openInspector: (handle: string) => void;
  /** Show a card's details, or put them away (null), without moving the focus: a finger holds it. */
  showCard: (handle: string | null) => boolean;
  onNewGame: () => void;
  onHome: () => void;
  /** This screen can use playmat mode, so its menu has the switch. */
  matSwitch: boolean;
  /** It is on, but its controls did not load. */
  matFailed: boolean;
  onRematch: () => void;
  /** After a game: open its review (a puzzle: go back to the review it came from). */
  onReview?: (() => void) | undefined;
  reviewLabel?: string | undefined;
  onRewind: () => void;
  openRewindList: () => void;
  /** Run a rewind if allowed now (hotseat: after the other player agrees). */
  requestRewind: (run: () => void) => void;
  /**
   * The player's deck has combos written (train/combos.ts): what to look for now, the line for this
   * turn of theirs, and that turn's number. Absent for a deck with none, hotseat and the tutorial.
   */
  combos?: { now: ComboNow[]; plan: string | null; turn: number; mine: boolean } | undefined;
}
