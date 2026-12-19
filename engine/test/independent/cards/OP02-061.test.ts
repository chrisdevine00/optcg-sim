/**
 * OP02-061 Morley (Blue Character, cost 4, 5000, Counter 1000, types Giant / Revolutionary Army).
 *
 * Card text: "[When Attacking] If you have 1 or less cards in your hand, your opponent cannot activate
 * the [Blocker] of any Character with a cost of 5 or less during this battle."
 *
 * Rules: the condition is checked when the attack is declared; "during this battle" ends with the
 * battle. Characters with a cost of 6 or more still block.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers } from '../helpers.ts';
import { BLUE, myTurn, RED, side, sortedIds, VAN } from './kit.ts';
import { SC } from './helpers-op02-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

const M = 'OP02-061';

function game(hand: string[], p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.crocLeader, BLUE, { hand, characters: [M] }),
    side(SC.luffy, RED, { characters: [SC.blocker4, SC.blocker5, SC.blocker6], ...p2 }),
  );
}
const morley = (g: ReturnType<typeof game>) => g.find('p1', 'characters', M);

describe('OP02-061 Morley: [When Attacking] with 1 or less cards in hand, cost 5 or less [Blocker] cannot activate', () => {
  it('1 card in hand: only the cost 6 Blocker can block (cost 4 and cost 5 cannot)', () => {
    const g = game([VAN.sai]);
    attack(g, morley(g), g.leader('p2'));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.blocker6)]);
  });

  it('0 cards in hand: the same, cost 5 or less cannot block', () => {
    const g = game([]);
    attack(g, morley(g), g.leader('p2'));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.blocker6)]);
  });

  it('2 cards in hand (the boundary): every Blocker can block', () => {
    const g = game([VAN.sai, VAN.marco]);
    attack(g, morley(g), g.leader('p2'));
    expect(blockers(g).sort()).toEqual(
      [SC.blocker4, SC.blocker5, SC.blocker6].map((c) => g.find('p2', 'characters', c)).sort(),
    );
  });

  it('the cost 5 boundary is included: a cost 5 Blocker cannot block, a cost 6 one can', () => {
    const g = game([], { characters: [SC.blocker5, SC.blocker6] });
    attack(g, morley(g), g.leader('p2'));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.blocker6)]);
  });

  it('with no Blocker of cost 6 or more the attack cannot be blocked at all', () => {
    const g = game([], { characters: [SC.blocker4, SC.blocker5] });
    attack(g, morley(g), g.leader('p2'));
    expect(blockers(g)).toEqual([]);
  });

  it('the cost 6 Blocker still works and takes the hit', () => {
    const g = game([]);
    attack(g, morley(g), g.leader('p2'));
    const saul = g.find('p2', 'characters', SC.blocker6);
    act(g, { type: 'block', blocker: saul });
    expect(g.card(saul).rested).toBe(true);
    act(g, { type: 'endCounter' });
    expect(g.life('p2')).toBe(4);
    expect(sortedIds(g, 'p2', 'characters')).toContain(SC.blocker6);
  });

  it('only for this battle: a later attack by the Leader can be blocked by every Blocker', () => {
    const g = game([]);
    attack(g, morley(g), g.leader('p2'));
    act(g, { type: 'block', blocker: g.find('p2', 'characters', SC.blocker6) });
    act(g, { type: 'endCounter' });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(blockers(g)).toHaveLength(2);
    expect(blockers(g)).toContain(g.find('p2', 'characters', SC.blocker4));
    expect(blockers(g)).toContain(g.find('p2', 'characters', SC.blocker5));
  });

  it('with 3 cards in hand the condition is not met and no Blocker is disabled', () => {
    const g = game([VAN.sai, VAN.marco, VAN.thatch]);
    attack(g, morley(g), g.leader('p2'));
    expect(blockers(g)).toHaveLength(3);
  });
});
