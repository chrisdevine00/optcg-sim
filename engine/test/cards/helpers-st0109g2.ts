/**
 * Helpers for the ST-01-09 group 2 card tests (ST02-014 .. ST04-003). Both Leaders are [ST03-001
 * Crocodile] with its text stripped, so a test never depends on a Leader script (the card under test
 * is the one whose script is read). Characters are the purple vanillas of `V`.
 */
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { game, expectDecision } from './helpers.ts';
import { withAbilities } from '../../src/testing.ts';
import { counterStep, useCounter } from './helpers-luffyace.ts';
import { dec, option } from './helpers.ts';

export {
  V,
  dec,
  expectDecision,
  hand,
  trash,
  pick,
  none,
  play,
  accept,
  decline,
  option,
  payDon,
  don,
  endCounter,
  passBlock,
  takeDamage,
} from './helpers.ts';
export { activate, offeredAb, canPick } from './helpers-w3s.ts';
export { at } from './helpers-op12g1.ts';
export { rested, attackLeader } from './helpers-a09g1.ts';
export { withDon } from './helpers-op14g1.ts';
export { useCounter };

export const L = 'ST03-001';
export const NAVY_VANILLA = 'ST03-012'; // Pacifista, cost 4, 6000, {Navy}
export const SUPERNOVA_VANILLA = 'ST02-004'; // Bege, cost 1, 1000, {Supernovas}, [Blocker]
export const NOVA_LEADER = 'ST02-001';
export const PAGE_ONE = 'ST04-012';

const strip = (g: TestGame): TestGame => {
  g.state = withAbilities(g.state, L, []);
  return g;
};

/** p1 with 10 active DON!!, p2; both Leaders [ST03-001] (inert) unless `leader` is given. */
export function mk(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame {
  const g = game(
    { leader: L, costArea: { active: 10, rested: 0 }, ...p1 },
    { leader: L, ...p2 },
    extra,
  );
  return p1.leader ? g : strip(g);
}

/** p2 attacks p1's Leader with a 7000 Character (V.c5); block passed; the Counter step is open. */
export function counterG(
  p1: Partial<PlayerSpec> = {},
  p2chars: NonNullable<PlayerSpec['characters']> = [],
  attacker = 'OP01-107',
): TestGame {
  const g = counterStep(
    {
      leader: L,
      life: ['OP02-077', 'OP02-077', 'OP02-077'],
      costArea: { active: 10, rested: 0 },
      ...p1,
    },
    { characters: p2chars },
    attacker,
  );
  strip(g);
  expectDecision(g, 'counter', 'p1');
  return g;
}

/** p2 attacks; p1's top Life card is `top`; the [Trigger] decision is open. */
export function trigG(
  top: string,
  p1: Partial<PlayerSpec> = {},
  p2chars: NonNullable<PlayerSpec['characters']> = [],
): TestGame {
  const g = counterG({ life: [top, 'OP02-077', 'OP02-077'], ...p1 }, p2chars);
  g.act({ type: 'endCounter' });
  expectDecision(g, 'trigger', 'p1');
  return g;
}

/** Answer a count prompt ("up to N") with `n`, when one is open. */
export function answerCount(g: TestGame, n: number): void {
  if (dec(g)?.kind === 'choose') option(g, String(n));
}

export { drain, zoneIds } from './helpers-st1214g2.ts';

/** p2's turn (4): p2 attacks p1's Leader with `attacker`; p1's Blocker decision is open. */
export function blockStep(
  p1: Partial<PlayerSpec>,
  p2chars: NonNullable<PlayerSpec['characters']>,
  attacker: string,
): TestGame {
  const g = game(
    { leader: L, costArea: { active: 5, rested: 0 }, ...p1 },
    { leader: L, characters: p2chars },
    { turn: 4, activePlayer: 'p2' },
  );
  strip(g);
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', attacker), target: g.leader('p1') });
  expectDecision(g, 'block', 'p1');
  return g;
}
