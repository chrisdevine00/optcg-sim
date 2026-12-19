/**
 * Constants for the OP-06 group 4 card tests. Every card named here is a vanilla (or a card whose
 * text is inert where the test puts it: a Leader's [Activate: Main] nobody activates).
 */
export { mk, rested, attackLeader, shrink, OPP } from './helpers-a09g1.ts';
export { activate, offeredAb, canPick, ids, finishBattle, plant, boost } from './helpers-a09g1.ts';
export { damageWith } from './triggers.ts';

/** {Thriller Bark Pirates} Leader (OP06-080; only a [DON!! x1] [When Attacking]). */
export const TBP_L = 'OP06-080';
/** {Dressrosa} Leader (OP04-039 Rebecca, blue/black). */
export const DRESS_L = 'OP04-039';
/** {Land of Wano} Leader (ST09-001 Yamato, only an [Activate: Main]). */
export const WANO_L = 'ST09-001';
/** [Enel] Leader (OP15-058, {Sky Island}). */
export const ENEL_L = 'OP15-058';
/** {Sky Island}{Shandian Warrior}{Jaya} Leader (OP08-098 Kalgara). */
export const SI_L = 'OP08-098';
/** {Thriller Bark Pirates} vanilla: Lola cost 4 / 6000. */
export const LOLA = 'OP06-094';
/** [Cerberus] OP06-087: {Thriller Bark Pirates}, cost 2 / 2000, [Blocker] only. */
export const CERBERUS = 'OP06-087';
/** {Land of Wano} vanillas: Otsuru cost 1 / 3000, Shinobu cost 3 / 5000. */
export const WANO1 = 'OP01-036';
export const WANO3 = 'OP01-043';
/** {Shandian Warrior} vanillas: Genbo cost 3 / 5000, Wyper cost 6 / 7000. */
export const SHAN3 = 'OP06-105';
export const SHAN6 = 'OP12-114';
/** Vanilla Character cost 5 / 7000 (purple), cost 9 / n.a. is not needed. */
export const fill = (n: number, card: string): string[] => Array.from({ length: n }, () => card);
export const names = (
  g: import('../fixtures/index.ts').TestGame,
  p: 'p1' | 'p2',
  z: Parameters<import('../fixtures/index.ts').TestGame['zone']>[1],
): string[] => g.zone(p, z).map((c) => c.card);
export { orderAll, canActivate, idsOf, rep } from './helpers-op15g2.ts';
export { counterStep, useCounter } from './helpers-luffyace.ts';

import { dec, option } from './helpers.ts';
/** Choose the nth (0-based) option of the pending `choose` decision (a mode of "Choose one"). */
export function mode(g: import('../fixtures/index.ts').TestGame, n: number): void {
  option(g, dec(g)!.options![n]!.id);
}
