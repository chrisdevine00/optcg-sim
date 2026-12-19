/**
 * Constants and helpers for the OP-07 group 2 card tests. Every card named below is a vanilla, or an
 * unscripted card whose text is inert where a test puts it.
 */
import type { PlayerId } from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';

export { mk, at, choices, isRested, rested, PLAIN_BLUE } from './helpers-op12g1.ts';
export { activateAb, canActivate, mk as mkx, oppTurn } from './helpers-eb04g1.ts';
export { canPick, pickable } from './helpers-w3s.ts';
export { finishBattle, p2Attacks, canHit } from './helpers-w4sb.ts';
export { finishOrder } from './helpers-luffyace.ts';
export { trigGame } from './helpers-op11g1.ts';
export {
  V,
  BLUE,
  PURPLE,
  hand,
  trash,
  don,
  dec,
  expectDecision,
  none,
  pick,
  option,
  accept,
  decline,
  play,
} from './helpers.ts';

/** {Fish-Man} Leader (Hody Jones, green). */
export const FISH_LEADER = 'OP06-020';
/** Red Leader [Sabo], {Revolutionary Army}; only an [Activate: Main], inert here. */
export const REV_LEADER = 'OP05-001';
/** Red Leader [Portgas.D.Ace]. */
export const ACE_LEADER = 'OP03-001';
/** Vanillas: red cost 1 / 3000; red {Fish-Man} cost 3 / 5000; yellow {Merfolk} [Camie] cost 1; yellow {Merfolk} cost 3. */
export const RED1 = 'EB01-005';
export const FISH3 = 'OP03-007';
export const CAMIE = 'OP03-101';
export const MERFOLK3 = 'OP03-111';
/** {Revolutionary Army} vanillas: black cost 5 / 6000 and red {Fish-Man} cost 3 / 5000. */
export const REV5 = 'OP12-083';
export const REV3 = 'OP05-012';
/** {Supernovas} vanillas: yellow cost 5 / 7000 and green cost 4 / 6000. */
export const SN5 = 'OP10-101';
export const SN4 = 'OP02-043';
/** {Amazon Lily} cost 4 and {Kuja Pirates} cost 6 vanillas. */
export const LILY = 'OP08-048';
export const KUJA = 'OP16-112';
/** A 2000-power Character (blue, cost 2) and a red vanilla [Portgas.D.Ace] cost 4. */
export const P2000 = 'EB01-026';
export const ACE_C = 'P-119';
/** Stages: green cost 1 and blue cost 2. */
export const STAGE1 = 'OP02-048';
export const STAGE2 = 'EB01-030';
/** Any printed red Event (not played in these tests). */
export const RED_EVENT = 'EB01-009';

/** K.O. `card` of `who` now, as an effect of `by`. */
export function koBy(g: TestGame, who: PlayerId, card: string, by: PlayerId, nth = 0): void {
  g.state = applyOp(g.state, { op: 'ko', card: g.find(who, 'characters', card, nth), by }).state;
}
