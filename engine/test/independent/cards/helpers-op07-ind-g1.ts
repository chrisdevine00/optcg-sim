/**
 * Shared scenery for the OP-07 independent tests, group 1. Public API and the frozen fixtures only.
 */
import { type CardId } from '@optcg/engine';
import { act, noDefence } from '../helpers.ts';
import type { TestGame } from '../../fixtures/index.ts';
import { PURPLE, RED, LEAD, side } from './kit.ts';

export { PURPLE, RED, LEAD, side };

export const CARD = {
  /** EB02-034 Komei: Purple, cost 4, 6000, Counter +1000, types Navy / Foxy Pirates. No text. */
  komei: 'EB02-034',
  /** OP07-060 Itomimizu: Purple, cost 3, 0 power, Counter +1000, Foxy Pirates. */
  itomimizu: 'OP07-060',
  /** OP07-071 Foxy: Purple, cost 7, 7000, Foxy Pirates. */
  foxy: 'OP07-071',
  /** OP07-072 Porche: Purple, cost 3, 5000, Foxy Pirates. */
  porche: 'OP07-072',
  /** OP07-065 Gina: Purple, cost 1, 0 power, Counter +2000, Foxy Pirates. */
  gina: 'OP07-065',
  /** OP07-066 Chopper: Purple, cost 2, 0 power, Counter +1000, [Blocker], Animal / Foxy Pirates. */
  chopper: 'OP07-066',
  /** OP07-108 Vega Force 01: Yellow, cost 4, 6000, Counter +1000, type Egghead. No text. */
  vegaForce: 'OP07-108',
  /** ST29-010 Franky: Yellow, cost 5, 6000, Counter +2000, Straw Hat Crew / Egghead. No text. */
  eggFranky5: 'ST29-010',
  /** ST29-006 Stussy: Yellow, cost 6, 7000, Counter +2000, Egghead. No text. */
  eggStussy6: 'ST29-006',
  /** ST03-002 Edward Weevil: Blue, cost 3, 5000, Counter +1000, Seven Warlords. No text. */
  weevil: 'ST03-002',
  /** ST03-006 Jinbe: Blue, cost 2, 4000, Counter +1000, Fish-Man / Seven Warlords / Sun Pirates. No text. */
  jinbe2: 'ST03-006',
  /** OP02-055 Dracule Mihawk: Blue, cost 6, 8000, Counter +1000, Seven Warlords. No text. */
  mihawk6: 'OP02-055',
  /** ST03-011 Buggy: Blue, cost 1, 3000, Counter +1000, Buggy's Delivery / Seven Warlords. No text. */
  buggy1: 'ST03-011',
  /** OP03-052 Merry: Blue, cost 1, 3000, Counter +1000, East Blue. No text. */
  merry1: 'OP03-052',
  /** OP03-046 Genzo: Blue, cost 2, 4000, East Blue. */
  genzo2: 'OP03-046',
  /** OP03-023 Alvida: Green, cost 1, 3000, Counter +1000. */
  alvida: 'OP03-023',
  /** OP01-036 Otsuru: Green, cost 1, 3000, Counter +1000, Land of Wano. No text. */
  otsuru: 'OP01-036',
  /** OP01-043 Shinobu: Green, cost 3, 5000, Land of Wano. No text. */
  shinobu: 'OP01-043',
  /** OP01-010 Komachiyo: Red, cost 1, 3000, Land of Wano (red). */
  komachiyo: 'OP01-010',
  /** OP03-087 Nero: Black, cost 3, 5000, Counter +1000, CP9. No text. */
  nero: 'OP03-087',
  /** OP02-107 Doberman: Black, cost 2, 4000, Navy. */
  doberman: 'OP02-107',
  /** OP02-097 Komille: Black, cost 1, 3000, Navy. */
  komille: 'OP02-097',
  /** OP03-084 Jerry: Black, cost 2, 4000, CP6. */
  jerry: 'OP03-084',
  /** OP09-038 Rob Lucci: Green, cost 4, 6000 (scenery only). */
} as const satisfies Record<string, CardId>;

/** End the turn, so the other player's next turn (with its Refresh Phase) has run. */
export function endTurn(g: TestGame): void {
  // Finish a pending battle first (the defender neither blocks nor counters).
  noDefence(g);
  act(g, { type: 'endTurn' });
}
