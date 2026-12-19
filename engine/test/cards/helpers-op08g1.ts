/**
 * Constants for the OP-08 group 1 card tests. Leaders named here only have an [Activate: Main] or a
 * [When Attacking] that needs DON!! given, so they are inert where a test puts them.
 */
export { mk, rested, attackLeader, shrink, OPP, EVENT, ODY } from './helpers-a09g1.ts';
export { activate, offeredAb, canPick, ids, finishBattle, plant, boost } from './helpers-a09g1.ts';

/** Leaders by type: {Minks}, {Drum Kingdom}, {Big Mom Pirates}, {Whitebeard Pirates}, {Animal Kingdom Pirates}. */
export const L = {
  minks: 'OP08-021',
  drum: 'OP08-001',
  bigMom: 'ST07-001',
  whitebeard: 'OP08-002',
  akp: 'ST04-001',
} as const;
/** Vanilla Characters by type. */
export const MINK = 'OP08-027'; // {Minks}, cost 1 / 3000
export const DRUM3 = 'OP08-009'; // {Drum Kingdom}, cost 3 / 5000
export const ANIMAL = { c3: 'ST12-004', c4: 'OP15-107' } as const; // {Animal}, cost 3 / 5000, cost 4 / 6000
export const BIGMOM = { c4: 'OP03-106', c5: 'OP13-070' } as const; // {Big Mom Pirates} cost 4 / 6000, 5 / 7000
export const WB = { c3: 'OP03-007', c4: 'OP03-006', c5: 'OP02-006' } as const; // {Whitebeard Pirates}
/** {Animal} vanillas with 4000 power or less: cost 1 / 3000 and cost 2 / 4000. */
export const ANIMAL_SMALL = { a3: 'OP02-084', a4: 'OP03-035' } as const;
