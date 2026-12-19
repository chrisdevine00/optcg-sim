/**
 * Helpers for the OP-03 group 3 card tests (OP03-042 to OP03-069, the blue and early purple cards).
 */
import { withAbilities } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import { BLUE, dec, expectDecision, game, none, pick, times } from './helpers.ts';

export { mk } from './helpers-op15g1.ts';
export { canPick, koBy } from './helpers-w3s.ts';
export { counterStep, useCounter } from './helpers-luffyace.ts';
export { damageGame } from './helpers-hancock-rosi.ts';
export { attack, finishBattle } from './helpers-op14g1.ts';
export { game };

/** [Iceburg] OP03-058, {Galley-La Company} and {Water Seven}; `inert` clears its text. */
export const WS_LEADER = 'OP03-058';
/** {Impel Down} Leader [Buggy] OP16-041. */
export const ID_LEADER = 'OP16-041';
/** A Leader with neither of those types. */
export const RED_LEADER = 'ST01-001';
/** A Water Seven vanilla-ish Character (cost 5) used as a stand-in. */
export const deckOf = (n: number): string[] => times(n, BLUE);
export const ca = (active: number) => ({ active, rested: 0 });

/** Clear the text of [Iceburg] so only the script under test acts. */
export function inert(g: TestGame): TestGame {
  if (g.card(g.leader('p1')).card === WS_LEADER) g.state = withAbilities(g.state, WS_LEADER, []);
  return g;
}

/** Pick `id` if a choice is open (an "up to 1" asked even when nothing qualifies), else do nothing. */
export function pickIfAsked(g: TestGame, id: string): void {
  if (dec(g)?.kind === 'choose') pick(g, [id]);
}
export function noneIfAsked(g: TestGame): void {
  if (dec(g)?.kind === 'choose') none(g);
}
export { expectDecision };

/** Answer every pending "order the rest at the bottom" decision with its first legal order. */
export function finishOrderAll(g: TestGame): void {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
}
