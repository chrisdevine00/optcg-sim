/** Helpers for the ST-01-09 group 4 card tests (ST05-016/017, ST06-xxx, ST07-xxx). */
import { withAbilities } from '../../src/testing.ts';
import type { InstanceId, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import {
  accept,
  endCounter,
  expectDecision,
  game,
  passBlock,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  V,
} from './helpers.ts';
import { costMod } from './helpers-eb03g2.ts';

export { canPick, offeredAb, activate } from './helpers-w3s.ts';
export { finishBattle } from './helpers-w4sb.ts';
export { attack } from './helpers-op14g1.ts';
export { triggerGame } from './helpers-op08g4.ts';
export { costMod, PLAIN_BLUE, PLAIN_PURPLE, V };

export const SAKAZUKI = 'ST06-001';
export const LINLIN = 'ST07-001';

export const dn = (n: number, rested = 0) => ({ active: n, rested });

/** p1's Main Phase with a plain Purple Leader and 10 DON!!; p2 with 5. */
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

/** `mk` with Sakazuki (ST06-001) or Linlin (ST07-001) as p1's Leader, its own text cleared. */
export function mkLeader(
  leader: string,
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame {
  const g = mk({ leader, ...p1 }, p2, extra);
  g.state = withAbilities(g.state, leader, []);
  return g;
}

/** Make `id` cost 0 for the turn (a cost 1 vanilla with -1). */
export const toZero = (g: TestGame, who: 'p1' | 'p2', card: string): InstanceId => {
  const id = g.find(who, 'characters', card);
  costMod(g, id, -(g.card(id).cost ?? 0));
  return id;
};

/**
 * p2 attacks p1's Leader with a 5000 Character (cost 3) beside `p2chars`, nobody blocks, and p1
 * activates the [Counter] of `handCard` (the first card of p1's hand).
 */
export function counterGame(
  handCard: string,
  p1: Partial<PlayerSpec> = {},
  p2chars: string[] = [],
  leader = PLAIN_PURPLE,
): TestGame {
  const g = game(
    { leader, hand: [handCard], costArea: dn(5), ...p1 },
    { leader: PLAIN_BLUE, characters: [V.c3, ...p2chars] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
  passBlock(g);
  expectDecision(g, 'counter', 'p1');
  g.act({ type: 'activate', card: g.find('p1', 'hand', handCard), ability: 'counter' });
  return g;
}

export const finishCounter = (g: TestGame): void => endCounter(g);
export const acceptTrigger = (g: TestGame): void => {
  g.act({ type: 'trigger', activate: true });
};
export { accept };

/**
 * p2 attacks p1's Leader with a 9000 Character, nobody blocks or counters, and p1's top Life card
 * `top` is revealed: the [Trigger] decision is pending. `p2` adds to p2's spec (a hand, say).
 */
export function trigGame(
  top: string,
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader = PLAIN_PURPLE,
): TestGame {
  const g = game(
    { leader, life: [top, V.c1], ...p1 },
    { leader: PLAIN_BLUE, characters: [V.c7], ...p2 },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
  passBlock(g);
  endCounter(g);
  expectDecision(g, 'trigger', 'p1');
  return g;
}

/** May `attacker` (p1) attack p2's Leader right now? */
export const canAttackLeader = (g: TestGame, attacker: InstanceId): boolean =>
  g.isLegal({ type: 'attack', attacker, target: g.leader('p2'), player: g.decider });
