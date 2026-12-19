/**
 * Constants and helpers for the OP-01 group 2 card tests (OP01-020 to OP01-044). Every card named
 * here is a vanilla or has no script that runs where the tests put it; the Leader [Kouzuki Oden]
 * has its text removed (`oden`).
 */
import type { InstanceId, PlayerSpec } from '@optcg/engine';
import { withAbilities } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import { expectDecision, game, PLAIN_BLUE, V } from './helpers.ts';
import { RED_LEADER } from './helpers-op15g1.ts';

export { V, PLAIN_BLUE, RED_LEADER };
export { activate, offeredAb, canPick, pickable } from './helpers-w3s.ts';
export { canHit, finishBattle } from './helpers-w4sb.ts';
export { cardsOf, finishOrder } from './helpers-luffyace.ts';
export { settle } from './helpers-op14g4.ts';
export { choose, counterStep, trigStep, useCounter } from './helpers-op08g2.ts';
export { restedCard } from './helpers-op14g1.ts';
export { shrinkLeader, boost } from './helpers-op15g1.ts';

/** [Kouzuki Oden] (Leader). Its text is removed by `oden`. */
export const ODEN = 'OP01-031';
/** {The Akazaya Nine}: [Kawamatsu] (cost 2, only a [Trigger], inert in play), and a cost 5 vanilla. */
export const AKAZAYA = { c2: 'OP01-037', c5: 'OP12-023' } as const;
/** {Land of Wano} vanillas: cost 1 (green), cost 3 (green), cost 7 (purple, 9000). Not {The Akazaya Nine}. */
export const WANO = { c1: 'OP01-036', c3: 'OP01-043', c7: 'OP01-092' } as const;
/** A red {Land of Wano} vanilla, cost 1. */
export const WANO_RED = 'OP01-010';
/** {Straw Hat Crew} vanillas: cost 3, 4, 5. */
export const SHC = { c3: 'OP02-028', c4: 'OP02-043', c5: 'OP02-039' } as const;
/** [Penguin] (cost 3, [Blocker]; its text is removed where it is played) and [Shachi & Penguin] (cost 4). */
export const PENGUIN = 'OP01-050';
export const SHACHI_PENGUIN = 'ST10-008';
/** A Leader named neither [Kouzuki Oden] nor anything special: ST01-001, Red. */
export const OTHER_LEADER = RED_LEADER;

/** p1 with the Red Leader and 6 active DON!! (up to 4 more can be given to Characters); p2 with a plain Leader. */
export function mk(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame {
  return game(
    { leader: RED_LEADER, costArea: { active: 6, rested: 0 }, ...p1 },
    { leader: PLAIN_BLUE, ...p2 },
    extra,
  );
}

/** `mk` with [Kouzuki Oden] as p1's Leader, its text removed. */
export function mkOden(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame {
  const g = mk({ leader: ODEN, ...p1 }, p2, extra);
  g.state = withAbilities(g.state, ODEN, []);
  return g;
}

/** Remove the text of these cards (they stand in as plain cards). */
export function inert(g: TestGame, ...cards: string[]): void {
  for (const c of cards) g.state = withAbilities(g.state, c, []);
}

/**
 * p2 (turn 4) attacks p1's Leader with `attacker` (3000 power by default); block passed, the
 * Counter Step is open for p1. `p1.hand` holds the [Counter] Events.
 */
export function counterVs(
  p1: Partial<PlayerSpec> = {},
  attacker: string | { card: string; don: number } = V.c1,
  p2: Partial<PlayerSpec> = {},
  before: (g: TestGame) => void = () => {},
): TestGame {
  const g = game(
    { leader: RED_LEADER, costArea: { active: 10, rested: 0 }, ...p1 },
    { leader: PLAIN_BLUE, ...p2, characters: [attacker, ...(p2.characters ?? [])] },
    { turn: 4, activePlayer: 'p2' },
  );
  before(g);
  const card = typeof attacker === 'string' ? attacker : attacker.card;
  const atk: InstanceId = g.find('p2', 'characters', card);
  g.act({ type: 'attack', attacker: atk, target: g.leader('p1') });
  if (g.legal().some((a) => a.type === 'block' && a.blocker === null))
    g.act({ type: 'block', blocker: null });
  expectDecision(g, 'counter', 'p1');
  return g;
}

/** p1 attacks p2's Leader with `attacker`. Stops at the first decision. */
export function attackLeader(g: TestGame, attacker: InstanceId): void {
  g.act({ type: 'attack', attacker, target: g.leader('p2') });
}

/** p2 attacks p1's Leader; p1's top Life card is `top`; the counter step is passed: the [Trigger] decision is open. */
export function triggerVs(top: string, p1: Partial<PlayerSpec> = {}): TestGame {
  const g = counterVs({ life: [top, V.c1, V.c1], ...p1 }, V.c5);
  g.act({ type: 'endCounter' });
  expectDecision(g, 'trigger', 'p1');
  return g;
}
