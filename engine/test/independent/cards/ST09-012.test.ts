/**
 * ST09-012 Yamato (Yellow Character, cost 3, 3000, Counter +2000, <Strike>, {Land of Wano}).
 * "[When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: This
 *  Character gains +2000 power until the start of your next turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attackLeader,
  count,
  finish,
  hand,
  kind,
  LD,
  lifeCards,
  mine,
  script,
  V,
} from './helpers-st0109-ind-g6.ts';

const Y = 'ST09-012';
const LIFE = [V.c1, V.c2, V.c3];

function swing(p1: object = {}) {
  const g = mine(
    { leader: LD.luffy, characters: [Y], life: LIFE, ...p1 },
    { leader: LD.luffy, life: [V.c4, V.c5, V.c6] },
  );
  attackLeader(g, g.find('p1', 'characters', Y));
  return g;
}
const yamato = (g: ReturnType<typeof swing>) => g.find('p1', 'characters', Y);

describe('ST09-012 Yamato', () => {
  it('top Life card to hand gives +2000 (3000 -> 5000)', () => {
    const g = swing();
    script(g, 'p1', ['yes', 'top']);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(lifeCards(g, 'p1')).toEqual([V.c2, V.c3]);
    expect(g.power(yamato(g))).toBe(5000);
  });

  it('bottom Life card to hand works too', () => {
    const g = swing();
    script(g, 'p1', ['yes', 'bottom']);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(lifeCards(g, 'p1')).toEqual([V.c1, V.c2]);
    expect(g.power(yamato(g))).toBe(5000);
  });

  it('"you may": declining leaves power at 3000 and Life at 3', () => {
    const g = swing();
    script(g, 'p1', ['no']);
    expect(g.power(yamato(g))).toBe(3000);
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('no DON!! is required for it to fire', () => {
    const g = swing();
    expect(kind(g)).toBe('optional');
  });

  it('with no Life cards the cost cannot be paid: no bonus', () => {
    const g = swing({ life: [] });
    script(g, 'p1', ['yes', 'top']);
    expect(g.power(yamato(g))).toBe(3000);
  });

  it('the bonus is still there after the battle, in the same turn', () => {
    const g = swing();
    script(g, 'p1', ['yes', 'top']);
    finish(g);
    expect(g.power(yamato(g))).toBe(5000);
    expect(count(g, 'p2', 'life')).toBe(2);
  });

  it('it lasts through the opponent turn and ends when my next turn starts', () => {
    const g = swing();
    script(g, 'p1', ['yes', 'top']);
    finish(g);
    act(g, { type: 'endTurn' });
    expect(g.decider).toBe('p2');
    expect(g.power(yamato(g))).toBe(5000);
    act(g, { type: 'endTurn' });
    expect(g.decider).toBe('p1');
    expect(g.power(yamato(g))).toBe(3000);
  });

  it('paying costs exactly one Life card, once', () => {
    const g = swing();
    script(g, 'p1', ['yes', 'top']);
    finish(g);
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(hand(g, 'p1')).toHaveLength(1);
  });
});
