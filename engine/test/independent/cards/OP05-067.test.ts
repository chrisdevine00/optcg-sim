/**
 * OP05-067 Zoro-Juurou (Character, Purple, cost 3, 4000, Counter +1000, Straw Hat Crew).
 *
 * Card text: "[When Attacking] If you have 3 or less Life cards, add up to 1 DON!! card from your
 * DON!! deck and set it as active."
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import { donOf, fillN, mine, takeMost } from './helpers-op05-ind-g3.ts';
import { PURPLE } from './kit.ts';

const ME = 'OP05-067';
function go(life: number, don = { active: 2, rested: 0 }) {
  const g = mine({ characters: [ME], life: fillN(PURPLE, life), costArea: don });
  attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
  takeMost(g);
  return g;
}

describe('OP05-067 Zoro-Juurou', () => {
  it('3 Life: adds 1 active DON!! from the DON!! deck', () => {
    const g = go(3);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
  });

  it('4 Life: no DON!!', () => {
    const g = go(4);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
  });

  it('2 Life and 1 Life both qualify ("3 or less")', () => {
    expect(donOf(go(2), 'p1').active).toBe(3);
    expect(donOf(go(1), 'p1').active).toBe(3);
  });

  it('0 Life qualifies too', () => {
    const g = go(0);
    expect(donOf(g, 'p1').active).toBe(3);
  });

  it('only 1 DON!! is added (up to 1)', () => {
    const g = go(3);
    expect(donOf(g, 'p1').deck).toBe(7);
  });

  it('the added DON!! is active, rested ones stay rested', () => {
    const g = go(3, { active: 1, rested: 2 });
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 2 });
  });

  it('empty DON!! deck: nothing is added and the attack goes on', () => {
    const g = go(3, { active: 10, rested: 0 });
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, deck: 0 });
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
  });

  it('it triggers on each attack declaration, not on play (not when merely on the field)', () => {
    const g = mine({
      characters: [ME],
      life: fillN(PURPLE, 3),
      costArea: { active: 2, rested: 0 },
    });
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
  });
});
