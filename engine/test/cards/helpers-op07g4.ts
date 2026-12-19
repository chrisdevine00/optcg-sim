/**
 * Constants and helpers for the OP-07 group 4 card tests (OP07-088 to OP07-119). Every constant is
 * a vanilla, or a card whose text is inert where the test puts it (it sits in a trash or a deck).
 */
import type { InstanceId, PlayerSpec } from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';
import { mk as mk15, RED_LEADER, boost } from './helpers-op15g1.ts';

export { RED_LEADER, boost, V, PLAIN_BLUE, PLAIN_PURPLE, game };
export { activate, offeredAb, canPick, pickable } from './helpers-w3s.ts';
export { koByEffect, ids } from './helpers-op14g4.ts';
export { plant, koedInBattle, oppAttack } from './helpers-op15g2.ts';
export { attackLeader, finishBattle, rested } from './helpers-a09g1.ts';
export { damageWith } from './triggers.ts';

/** [Vegapunk], the {Egghead} Leader whose name the [Trigger]s ask for (its text is inert here). */
export const VEGAPUNK_LEADER = 'OP07-097';
/** {Egghead} vanilla Characters by cost: 1 / 3000, 3 / 5000, 4 / 6000, 5 / 6000, 6 / 7000. */
export const EGG = {
  c1: 'ST21-013',
  c3: 'ST21-006',
  c4: 'OP07-108',
  c5: 'OP13-101',
  c6: 'OP13-111',
} as const;
/** {CP} vanilla Characters by cost: 2 {CP6}, 3 {CP9}, 4 {CP9}, 5 {CP9}, 6 {CP0}. */
export const CP = {
  c2: 'OP03-084',
  c3: 'OP03-087',
  c4: 'OP03-082',
  c5: 'OP03-085',
  c6: 'OP07-089',
} as const;
/** A [Rob Lucci] vanilla Character (OP09-038, cost 4, 6000) and a [Rob Lucci] Leader (OP07-079). */
export const LUCCI = 'OP09-038';
export const LUCCI_LEADER = 'OP07-079';
/** An Event with no script of its own (cost 3, Draw 2): a filler for a trash or a hand. */
export const EVENT = 'OP03-056';

export const times = (n: number, card: string): string[] => Array.from({ length: n }, () => card);

/** p1 with 10 active DON!! and the Red Leader unless given; p2 with a plain Leader. */
export function mk(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof mk15>[2] = {},
): TestGame {
  return mk15(p1, p2, extra);
}

/** p2's turn (turn 4). */
export const OPP = { turn: 4, activePlayer: 'p2' } as const;

/** Lower `target` (any side) by `n` for this turn as an effect of `by`. */
export function shrink(g: TestGame, target: InstanceId, n: number, by: 'p1' | 'p2' = 'p2'): void {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'power',
      target,
      amount: -n,
      duration: { kind: 'thisTurn', turn: 3 },
      controller: by,
    },
  }).state;
}

/** p2's V.c7 (9000) attacks p1's Leader; no block, p1 is at the counter step with `p1`'s hand. */
export function underAttack(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}): TestGame {
  const g = game(
    { leader: RED_LEADER, costArea: { active: 5, rested: 0 }, ...p1 },
    { leader: PLAIN_BLUE, characters: [V.c7], ...p2 },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
  g.act({ type: 'block', blocker: null });
  return g;
}

/**
 * p2 attacks p1's Leader with V.c7 and the top Life card of p1 is `top`; p1 owes the [Trigger]
 * decision. `p2` places more of the opponent's cards on the board (`damageWith` has only V.c7).
 */
export function triggerWith(
  top: string,
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
): TestGame {
  const g = game(
    { leader: 'OP17-058', life: [top, V.c1], ...p1 },
    { leader: PLAIN_BLUE, ...p2, characters: [V.c7, ...(p2.characters ?? [])] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
  if (g.legal().some((a) => a.type === 'optional')) g.act({ type: 'optional', accept: false });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
  return g;
}
