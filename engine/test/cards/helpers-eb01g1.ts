/**
 * Constants for the EB-01 group 1 card tests (EB01-001 to EB01-029). Every card named below is a
 * vanilla, a [Blocker]-only card, or a Leader whose text is inert where the test puts it.
 */
export {
  mk,
  attackLeader,
  finishBattle,
  p2Attacks,
  plant,
  rested,
  oppAttack,
} from './helpers-a09g1.ts';
export { activate, offeredAb, canPick, pickable, koBy } from './helpers-w3s.ts';
export { counterGame } from './helpers-op14g4.ts';
export { ids } from './helpers-op14g4.ts';
export { offeredPicks } from './helpers-w5c2.ts';

/** Leaders: {Supernovas} (ST01-001, the default of `mk`), {Land of Wano}, {Whitebeard Pirates}, {Baroque Works}, {Impel Down}. */
export const SUPERNOVAS = 'ST01-001';
export const WANO_LEADER = 'ST09-001';
export const WB_LEADER = 'OP02-001';
export const BW_LEADER = 'ST03-001';
export const IMPEL_LEADER = 'OP02-049';
/** {Land of Wano} Characters: cost 5 / 7000 with a Counter, cost 2 / 4000 with a Counter, cost 3 [Blocker] with no Counter. */
export const WANO = { c5: 'ST09-013', c2: 'ST09-006', noCounter: 'ST09-007' } as const;
/** {Impel Down} vanillas: cost 1, 4, 5. */
export const IMPEL = { c1: 'OP02-084', c4: 'OP02-088', c5: 'OP02-053' } as const;
/** {SMILE} vanillas: cost 3 (5000) and cost 2. {Animal}: cost 1, 2, 4. */
export const SMILE = { c3: 'OP02-077', c2: 'OP02-080' } as const;
export const ANIMAL = { c1: 'OP02-084', c2: 'OP03-035', c4: 'OP02-088' } as const;
/** {Donquixote Pirates} vanillas: cost 3 yellow, cost 5 blue. */
export const DP = { c3: 'OP12-110', c5: 'OP01-065' } as const;
/** An Event (cost 3, Draw 2) and a Stage. */
export const EVENT = 'OP03-056';
export const STAGE = 'OP04-096';
/** The other [Cavendish] (OP01-008) and a card with no [Cavendish] in its name. */
export const CAVENDISH_OLD = 'OP01-008';
