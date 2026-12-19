/** Helpers for the OP-02 group 5 card tests (OP02-100 to OP02-121, the Navy Characters and Events). */
import { applyOp } from '../../src/testing.ts';
import type { InstanceId, PlayerId } from '@optcg/engine';
import { dec } from './helpers.ts';
import type { TestGame } from '../fixtures/index.ts';

export { canPick, choose, mk, RED, rested, attackLeader, finishBattle } from './helpers-op08g2.ts';
export { counterStep, trigStep, useCounter } from './helpers-op08g2.ts';
export { V, PLAIN_BLUE } from './helpers-op08g2.ts';

/** Blockers: cost 2, cost 3 and cost 6 vanillas. */
export const BLK = { c2: 'OP04-077', c3: 'OP04-089', c6: 'EB03-019' } as const;

/** Lower `card` (of `who`) by `n` for this turn (a stand-in for an effect that did it). */
export function lower(g: TestGame, who: PlayerId, card: string, n: number, turn = 3): void {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'cost',
      target: g.find(who, 'characters', card),
      amount: -n,
      duration: { kind: 'thisTurn', turn },
      controller: 'p1',
    },
  }).state;
}

export const costOf = (g: TestGame, who: PlayerId, card: string): number =>
  g.card(g.find(who, 'characters', card)).cost ?? 0;

export const canBlock = (g: TestGame, blocker: InstanceId): boolean =>
  g.legal().some((a) => a.type === 'block' && a.blocker === blocker);

export const canAttack = (
  g: TestGame,
  who: PlayerId,
  id: InstanceId,
  target: InstanceId,
): boolean => g.isLegal({ type: 'attack', attacker: id, target, player: who });

export const open = (g: TestGame): string | undefined => dec(g)?.kind;
