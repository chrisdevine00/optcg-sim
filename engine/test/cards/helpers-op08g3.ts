/**
 * Fixtures for the OP-08 group 3 card tests (OP08-049 .. OP08-085). Every constant is a vanilla, or a
 * card whose text is inert where the test puts it.
 */
import type { PlayerId, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, PURPLE, times, V } from './helpers.ts';

export { PLAIN_BLUE, PLAIN_PURPLE, PURPLE, V };
/** {Whitebeard Pirates} Leader (inert here). */
export const WB_LEADER = 'ST13-002';
/** {Whitebeard Pirates} Characters, no text: cost 3 ({Whitebeard Pirates Allies}), 4, 5. */
export const WB3 = 'ST22-004';
export const WB4 = 'OP02-003';
export const WB5 = 'OP02-006';
/** A {Whitebeard Pirates} Event (no [Main] script needed: only sits in a hand or deck). */
export const WB_EVENT = 'OP02-022';
/** A Leader with the {Animal Kingdom Pirates} type (Purple): ST04-001 is the same, a plain Leader. */
export const AKP_LEADER = PLAIN_PURPLE;
/** {Animal Kingdom Pirates} Characters, no text: cost 3 (Blue) and cost 5 (Purple). */
export const AKP3 = 'EB01-025';
export const AKP5 = 'OP01-107';
/** {CP9} Characters, no text: cost 2 ({CP6}), 3, 4. */
export const CP2 = 'OP03-084';
export const CP3 = 'OP03-087';
export const CP4 = 'OP03-082';
/** Cost-8 vanilla (Red, 10000). */
export const C8 = 'EB02-004';

/** The ids of the cards in a zone. */
export const idsOf = (g: TestGame, p: PlayerId, z: Parameters<TestGame['zone']>[1]): string[] =>
  g.zone(p, z).map((c) => c.card);

/** p1's Main Phase, ten DON!! (active) unless said, p2 plain. `p1`/`p2` merge over the defaults. */
export function mk(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame {
  return game(
    { leader: PLAIN_PURPLE, costArea: { active: 10, rested: 0 }, ...p1 },
    { leader: PLAIN_BLUE, ...p2 },
    extra,
  );
}

/** A deck: these on top, then filler. */
export const deckOf = (top: string[], fill = PURPLE): string[] => [...top, ...times(10, fill)];

/** The options offered by the pending decision. */
export const optionIds = (g: TestGame): string[] => (dec(g)?.options ?? []).map((o) => o.id);
