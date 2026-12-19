/**
 * Constants for the OP-06 group 2 card tests (OP06-031 to OP06-060). Every card named is a vanilla
 * or has a text that is inert where the test puts it.
 */
import { withAbilities } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
export { mk, RED_LEADER, EB_LEADER, FISH_LEADER, boost } from './helpers-op15g1.ts';
export { activate, offeredAb, canPick, pickable, koBy } from './helpers-w3s.ts';
export { payDonMinus } from './helpers-st2627.ts';
export { finishBattle, p2Attacks } from './helpers-w4sb.ts';
export { damageGame } from './helpers-hancock-rosi.ts';
export { donArea } from './helpers-luffyace.ts';

/** [Jinbe] {Fish-Man} cost 2 / 4000 and {Fish-Man} cost 4 / 6000. */
export const FISH = { c2: 'OP02-033', c4: 'OP07-027' } as const;
/** {Merfolk} vanillas: cost 1 / 3000, cost 3, cost 5. */
export const MERFOLK = { c1: 'OP03-101', c3: 'OP03-111', c5: 'OP15-030' } as const;
/** {Navy} vanillas: black cost 1 / 3000, cost 2 / 4000; [Tashigi] green cost 5 {Navy}{East Blue}. */
export const NAVY = { c1: 'OP02-097', c2: 'OP02-107' } as const;
export const TASHIGI5 = 'EB05-015';
/** {East Blue} vanillas: cost 1 / 3000, cost 5 / 7000. */
export const EB = { c1: 'OP03-023', c5: 'EB05-015' } as const;
/** [Vinsmoke Ichiji] cost 7 (OP11-043, nothing on play). */
export const ICHIJI7 = 'OP11-043';
/** A [Counter] Event (cost 1) with a plain effect, for the opponent to activate. */
export const COUNTER_EVENT = 'OP12-038';
/** [Crocodile] ST03-003: [Blocker]; [DON!! x1] [On Block] places a Character of cost 2 or less at the deck bottom. */
export const CROCODILE = 'ST03-003';

/** Remove every ability of `card` (its text is irrelevant to the test). */
export function blank(g: TestGame, card: string): void {
  g.state = withAbilities(g.state, card, []);
}
