/**
 * Helpers for the ST-01 to ST-09 group 5 card tests (ST07, ST08 and ST09 cards). The Leader is
 * OP01-060 [Doflamingo] (no script) unless a test names another.
 */
export {
  accept,
  canUse,
  ca,
  decline,
  don,
  expectDecision,
  hand,
  mk,
  none,
  NEUTRAL_LEADER,
  p2Attacks,
  pick,
  play,
  toLife,
  trash,
  use,
  V,
} from './helpers-st0109g3.ts';
export {
  dec,
  option,
  endCounter,
  game,
  passBlock,
  takeDamage,
  PLAIN_BLUE,
  PLAIN_PURPLE,
} from './helpers.ts';
export { activate, canPick, koBy, offeredAb, pickable } from './helpers-w3s.ts';

import type { TestGame } from '../fixtures/index.ts';

/** The card ids of a zone, top first. */
export const ids = (g: TestGame, p: 'p1' | 'p2', zone: Parameters<TestGame['zone']>[1]): string[] =>
  g.zone(p, zone).map((c) => c.card);

import { dec as decision, option as pickOption } from './helpers.ts';

/** Choose mode `n` (0-based) of the pending `chooseOne`. */
export function mode(g: TestGame, n: number): void {
  pickOption(g, decision(g)!.options![n]!.id);
}
