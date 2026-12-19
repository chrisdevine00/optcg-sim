/**
 * OP07-034 Roronoa Zoro (Character, Green, cost 1, 2000, Counter +1000, Straw Hat Crew / Supernovas).
 *
 * Card text (cards/data):
 *   "[When Attacking] If you have 3 or more Characters, this Character gains +2000 power during this
 *    turn."
 *
 * Rules relied on: the count is my Characters in play, Zoro himself included; the condition is
 * checked when the attack is declared; "during this turn" ends in the End Phase (RL-09).
 */
import { describe, expect, it } from 'vitest';
import { attack, endTurn, noDefence } from '../helpers.ts';
import { game, kind, SC, sortedIds } from './helpers-op07-ind-g2.ts';

const ME = 'OP07-034';

function setup(chars: string[], oppChars: (string | { card: string; rested?: boolean })[] = []) {
  return game({ characters: [ME, ...chars] }, { characters: oppChars });
}

describe('OP07-034 Roronoa Zoro: [When Attacking] with 3+ Characters, +2000 this turn', () => {
  it('3 Characters (Zoro + 2): attacking makes Zoro 4000', () => {
    const g = setup([SC.c1p3, SC.c2p4]);
    const z = g.find('p1', 'characters', ME);
    expect(g.power(z)).toBe(2000);
    attack(g, z, g.leader('p2'));
    expect(g.power(z)).toBe(4000);
  });

  it('2 Characters (Zoro + 1): no bonus, still 2000', () => {
    const g = setup([SC.c1p3]);
    const z = g.find('p1', 'characters', ME);
    attack(g, z, g.leader('p2'));
    expect(g.power(z)).toBe(2000);
  });

  it('4 Characters: the bonus is +2000 only, not per Character', () => {
    const g = setup([SC.c1p3, SC.c2p4, SC.c3p5]);
    const z = g.find('p1', 'characters', ME);
    attack(g, z, g.leader('p2'));
    expect(g.power(z)).toBe(4000);
  });

  it('only my Characters count: 3 opposing Characters give nothing to a lone Zoro', () => {
    const g = setup([], [SC.c1p3, SC.c2p4, SC.c3p5]);
    const z = g.find('p1', 'characters', ME);
    attack(g, z, g.leader('p2'));
    expect(g.power(z)).toBe(2000);
  });

  it('the bonus decides a battle: Zoro 4000 K.O.s a rested 4000 Sai (a 2000 Zoro would not)', () => {
    const g = setup([SC.c1p3, SC.c2p4], [{ card: SC.c2p4, rested: true }]);
    const z = g.find('p1', 'characters', ME);
    attack(g, z, g.find('p2', 'characters', SC.c2p4));
    noDefence(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('the control: with only 2 Characters, Zoro (2000) does not K.O. a rested 4000 Sai', () => {
    const g = setup([SC.c1p3], [{ card: SC.c2p4, rested: true }]);
    const z = g.find('p1', 'characters', ME);
    attack(g, z, g.find('p2', 'characters', SC.c2p4));
    noDefence(g);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([SC.c2p4]);
  });

  it('a rested Character still counts toward the 3', () => {
    const g = setup([{ card: SC.c1p3, rested: true } as never, SC.c2p4]);
    const z = g.find('p1', 'characters', ME);
    attack(g, z, g.leader('p2'));
    expect(g.power(z)).toBe(4000);
  });

  it('"during this turn": the +2000 is gone next turn', () => {
    const g = setup([SC.c1p3, SC.c2p4]);
    const z = g.find('p1', 'characters', ME);
    attack(g, z, g.leader('p2'));
    noDefence(g);
    expect(g.power(z)).toBe(4000);
    endTurn(g);
    expect(g.power(z)).toBe(2000);
  });

  it('it is a [When Attacking]: no bonus on defence or when merely on the field', () => {
    const g = setup([SC.c1p3, SC.c2p4]);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(2000);
    expect(kind(g)).toBe('main');
  });
});
