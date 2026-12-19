/**
 * Fixtures for the OP-06 group 3 card tests (OP06-061 .. OP06-086). Every constant is a vanilla, or a
 * card whose text is inert where the test puts it.
 */
import type { InstanceId, PlayerSpec } from '@optcg/engine';
import { withAbilities } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE, PURPLE, times, V } from './helpers.ts';

export { PLAIN_BLUE, PLAIN_PURPLE, PURPLE, V, times };
export { activate, offeredAb, canPick, pickable } from './helpers-w3s.ts';
export { plant } from './helpers-op15g2.ts';
export { finishBattle, p2Attacks } from './helpers-w4sb.ts';

/** {FILM} Leader (ST05-001: only an [Activate: Main], inert here). */
export const FILM_LEADER = 'ST05-001';
/** {GERMA 66} Leader OP06-042 (its [Your Turn] draw is removed by `mkGerma`). */
export const GERMA_LEADER = 'OP06-042';
/** {Thriller Bark Pirates} Leader OP06-021 (only an [Activate: Main], inert here). */
export const TBP_LEADER = 'OP06-021';
/** {FILM} vanillas: cost 1 / 3000 [Gordon], cost 3 / 5000 [Usopp], cost 4 / 6000 [Zoro], cost 5 / 7000 [Franky]. */
export const FILM = { c1: 'ST05-007', c3: 'OP02-028', c4: 'OP02-043', c5: 'OP02-039' } as const;
/** {Thriller Bark Pirates} Characters with no script: cost 4 / 6000 [Lola OP06-094 has a script, so Moria OP02-054 is used]. */
export const TBP = { c2: 'OP06-087', c4: 'OP02-054' } as const;

export const dn = (n: number, rested = 0) => ({ active: n, rested });

/** p1's Main Phase with a plain Purple Leader and `p1Don` active DON!!; p2 with `p2Don`. */
export function mk(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame {
  return game(
    { leader: PLAIN_PURPLE, costArea: dn(10), ...p1 },
    { leader: PLAIN_BLUE, costArea: dn(5), ...p2 },
    extra,
  );
}

/** `mk` with the {GERMA 66} Leader OP06-042, its own text removed so only the card under test acts. */
export function mkGerma(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame {
  const g = mk({ leader: GERMA_LEADER, ...p1 }, p2, extra);
  g.state = withAbilities(g.state, GERMA_LEADER, []);
  return g;
}

export const idOf = (
  g: TestGame,
  who: 'p1' | 'p2',
  zone: Parameters<TestGame['find']>[1],
  card: string,
  nth = 0,
): InstanceId => g.find(who, zone, card, nth);
