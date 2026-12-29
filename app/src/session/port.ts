/**
 * What the game screen needs from a session, wherever the game is held: on this device
 * (`GameSession`), or on the friend play server (`RemoteSession`, app/src/friends/). Everything is in
 * views and handles; no member gives away game state.
 */
import type {
  Action,
  GameEvent,
  Intent,
  PlayerId,
  Preview,
  ProjectedView,
  Reason,
  SearchView,
} from '@optcg/engine';
import type { ApplyResult, Move, PublicView, SessionRecord, Simulation } from './session.ts';

export interface SessionPort {
  /** Bumps on every change, for React's useSyncExternalStore. */
  readonly version: number;
  readonly subscribe: (fn: () => void) => () => void;

  // The position
  view(player: PlayerId): ProjectedView;
  publicView(viewer: PlayerId): PublicView;
  searchView(player: PlayerId): SearchView;
  /** Who owes the current decision, or null when the game is over. */
  decider(): PlayerId | null;
  characterSlots(player: PlayerId): number[];
  /** The Life card waiting on `player`'s own damage decision. Null for anyone else. */
  pendingLifeCard(player: PlayerId): string | null;
  translate(from: PlayerId, handle: string, to: PlayerId): string | null;

  // The game so far
  readonly actionCount: number;
  readonly seed: number;
  readonly engineVersion: string;
  initialLife(): Record<PlayerId, number>;
  turns(): { turn: number; player: PlayerId }[];
  log(viewer: PlayerId): { moves: Move[]; events: GameEvent[][]; start: GameEvent[] };
  publicLog(viewer: PlayerId): { moves: Move[]; events: GameEvent[][]; start: GameEvent[] };
  eventsFrom(index: number, viewer: PlayerId): GameEvent[];
  eventTypesFrom(index: number): string[];
  startEventsFor(viewer: PlayerId): GameEvent[];
  actionsSince(n: number): readonly Action[];
  exportRecord(): SessionRecord;

  // Questions about a move
  /** `after`: once `player` has done these (a game on this device only). */
  whyNot(player: PlayerId, intent: Intent, after?: Action[]): Reason | null;
  /** Null when it is not known what the action would do. */
  preview(player: PlayerId, viewAction: Action): Preview | null;
  simulate(player: PlayerId, staged: Action[]): Simulation;
  optionalCostPayable(player: PlayerId, viewAction: Action): boolean | null;

  // Acting
  /** `ok`: taken here, or sent to where the game is held; then the position changes later. */
  apply(player: PlayerId, viewAction: Action, intentId?: string): ApplyResult;
  autoSkip(observedByOtherHuman: boolean): Action | null;

  // Rewind
  readonly rewound: boolean;
  readonly canForward: boolean;
  rewindTo(index: number): boolean;
  rewindMove(humans: readonly PlayerId[]): Move | null;
  backToLastDecision(player: PlayerId): Move | null;
  forward(): boolean;
}
