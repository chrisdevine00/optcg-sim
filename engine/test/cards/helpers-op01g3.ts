/**
 * Fixtures for the OP-01 group 3 card tests (OP01-046 to OP01-073). Cards named here are vanillas
 * or have text that does not run where the tests put them.
 */
import type { PlayerSpec } from '@optcg/engine';
import { expectDecision } from './helpers.ts';
import { counterVs, mk, V } from './helpers-op01g2.ts';
import type { TestGame } from '../fixtures/index.ts';

export * from './helpers-op01g2.ts';
export { koByEffect } from './helpers-op14g4.ts';

/** {Heart Pirates} vanillas: [Bepo] (cost 1), [Jean Bart] (cost 4), [Heart Pirates] cost 5. */
export const HP = { bepo: 'ST02-012', c4: 'OP01-045', c5: 'OP04-087' } as const;
/** Scripted [Main] Events: blue cost 3, blue cost 2, blue cost 1 and red cost 3. */
export const BLUE_EVENT_3 = 'OP03-056';
export const BLUE_EVENT_2 = 'OP05-057';
export const BLUE_EVENT_1 = 'OP06-057';
export const RED_EVENT_3 = 'OP15-019';
export { mk, V };

/**
 * p2 attacks p1's Leader with a 7000 Character, block passed, counter passed and the top Life card
 * is `top`: the [Trigger] decision is open. `p2` is added to the opponent's side.
 */
export function trigVs(
  top: string,
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
): TestGame {
  const g = counterVs({ life: [top, V.c1, V.c1], ...p1 }, V.c7, p2);
  g.act({ type: 'endCounter' });
  expectDecision(g, 'trigger', 'p1');
  return g;
}
