/**
 * OP05-066 Jinbe (Character, Purple, cost 5, 6000, Counter +1000, Fish-Man / Straw Hat Crew).
 *
 * Card text: "[Blocker] [Opponent's Turn] If you have 10 DON!! cards on your field, this Character
 * gains +1000 power."
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import { blockers, mine, theirs, SC } from './helpers-op05-ind-g3.ts';

const ME = 'OP05-066';
const def = (active: number, rested = 0, p1: object = {}) =>
  theirs({ characters: [ME], costArea: { active, rested }, ...p1 }, { characters: [SC.c5] });

describe('OP05-066 Jinbe', () => {
  it('[Blocker]: can be declared as a blocker', () => {
    const g = def(3);
    attack(g, g.find('p2', 'characters', SC.c5), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it("10 DON!! on the opponent's turn: 7000", () => {
    const g = def(10);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(7000);
  });

  it('9 DON!!: 6000', () => {
    const g = def(9);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(6000);
  });

  it('rested DON!! count (5 + 5)', () => {
    const g = def(5, 5);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(7000);
  });

  it('given DON!! count too (9 in the cost area + 1 given to the Leader)', () => {
    const g = def(9, 0, { leader: { card: 'ST04-001', don: 1 }, donDeck: 0 });
    expect(g.power(g.find('p1', 'characters', ME))).toBe(7000);
  });

  it('[Opponent\'s Turn]: on my own turn with 10 DON!! it stays 6000', () => {
    const g = mine({ characters: [ME], costArea: { active: 10, rested: 0 } });
    expect(g.power(g.find('p1', 'characters', ME))).toBe(6000);
  });

  it('as a blocker at 10 DON!! it survives a 6000-power... a 7000 attacker ties and K.O.s it, at 9 DON!! too', () => {
    // Kingdew is 7000: vs Jinbe 7000 (10 DON!!) the attacker wins ties and K.O.s; this just checks the power used.
    const g = def(10);
    attack(g, g.find('p2', 'characters', SC.c5), g.leader('p1'));
    expect(g.power(g.find('p1', 'characters', ME))).toBe(7000);
  });

  it('a rested Jinbe cannot block', () => {
    const g = theirs({ characters: [{ card: ME, rested: true }] }, { characters: [SC.c5] });
    attack(g, g.find('p2', 'characters', SC.c5), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });
});
