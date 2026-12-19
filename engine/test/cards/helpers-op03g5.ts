/**
 * Helpers for the OP-03 group 5 card tests (OP03-100 to OP03-123, the yellow Big Mom Pirates).
 */
import { withAbilities } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import { PLAIN_BLUE } from './helpers.ts';

export { mk } from './helpers-op15g1.ts';
export { canPick } from './helpers-w3s.ts';
export { attack, finishBattle } from './helpers-op14g1.ts';
export { counterStep, useCounter } from './helpers-luffyace.ts';
export { triggerGame, TRIG_CARD, PLAIN_CARD } from './helpers-op08g4.ts';
export { RED_LEADER } from './helpers-op15g1.ts';
export { PLAIN_BLUE };

/** [Charlotte Linlin] ST07-001, a {Big Mom Pirates} Leader; `inert` clears its text. */
export const BMP_LEADER = 'ST07-001';

/** Clear the text of the {Big Mom Pirates} Leader so only the script under test acts. */
export function inert(g: TestGame): TestGame {
  if (g.card(g.leader('p1')).card === BMP_LEADER) g.state = withAbilities(g.state, BMP_LEADER, []);
  return g;
}

/** The card ids of a zone, in order. */
export const zoneIds = (g: TestGame, p: 'p1' | 'p2', zone: Parameters<TestGame['zone']>[1]) =>
  g.zone(p, zone).map((c) => c.card);
export const ca = (active: number) => ({ active, rested: 0 });
export { activate, koBy, offeredAb } from './helpers-w3s.ts';
export { finishOrder } from './helpers-luffyace.ts';
