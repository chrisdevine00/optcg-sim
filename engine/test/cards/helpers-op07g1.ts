/**
 * Constants and helpers for the OP-07 group 1 card tests (the cards of docs/research/OP-07-scripting-g1.md).
 * Every card named below is a vanilla, or a card whose own text is inert where the test puts it.
 */
import type { PlayerSpec } from '@optcg/engine';
import { withAbilities } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

export { PLAIN_BLUE, PLAIN_PURPLE, V, game };
export { mk, RED_LEADER, boost } from './helpers-op15g1.ts';
export { activate, offeredAb, canPick, pickable } from './helpers-w3s.ts';
export { p2Attacks, finishBattle } from './helpers-w4sb.ts';

/** [Komei] (EB02-034): a {Navy}{Foxy Pirates} vanilla, cost 4 / 6000. */
export const KOMEI = 'EB02-034';
/** A {Straw Hat Crew}-free, {Foxy Pirates}-free purple Leader whose text is inert (ST04-001 Kaido). */
export const PURPLE_LEADER = PLAIN_PURPLE;

/** Remove a card's script (so it acts as a vanilla) wherever it appears in this game. */
export function inert(g: TestGame, ...cards: string[]): void {
  for (const c of cards) g.state = withAbilities(g.state, c, []);
}

export type Spec = Partial<PlayerSpec>;

export { finishOrder, cardsOf } from './helpers-luffyace.ts';
export { plant } from './helpers-op15g2.ts';

/** Give every copy of `card` (a vanilla stand-in in the position) a planted [Activate: Main] `k` doing `action`. */
export function plantOn(g: TestGame, card: string, action: Record<string, unknown>): void {
  g.state = withAbilities(g.state, card, [
    { id: 'k', kind: 'activate', when: 'activateMain', effect: [{ do: action }] } as never,
  ]);
}

export { damageWithP2 } from './helpers-rgl-penel.ts';
export { counterStep, useCounter } from './helpers-luffyace.ts';
export const BLACK_LEADER = 'ST06-001';
export const GREEN_LEADER = 'ST02-001';
export const BLUE_LEADER = 'ST03-001';
