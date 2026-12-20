/**
 * Helpers for the independent tests of ST04-004..017 and ST05-001..014 (group 3 of ST-01-09).
 * Public API, frozen fixtures and the shared kits only.
 */
import type { InstanceId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { accept, kind, payDon, playFromHand } from './helpers-op01-ind-g2.ts';

export * from './helpers-op01-ind-g2.ts';

/** Purple Leader of the {Animal Kingdom Pirates} type: ST04-001 Kaido, 5000, 5 Life. [Activate: Main] only. */
export const AKP_LEADER = 'ST04-001';
/** ST05-001 Shanks (Leader under test in one file; here scenery). */
export const SHANKS = 'ST05-001';

/** If the engine asks "pay this DON!! cost?", say yes. Then pay `n` DON!! (by default from active ones). */
export function payCost(
  g: TestGame,
  n = 1,
  from: 'costActive' | 'costRested' | 'given' = 'costActive',
  givenTo?: InstanceId,
): void {
  if (kind(g) === 'optional') accept(g);
  payDon(g, n, from, givenTo);
}

/** Play `card` from hand, accept the optional "DON!! −1" cost and pay it. Stops at the effect's next decision. */
export function playAndPay(g: TestGame, card: string, n = 1): InstanceId {
  const id = playFromHand(g, card);
  payCost(g, n);
  return id;
}
