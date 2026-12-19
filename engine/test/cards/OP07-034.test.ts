/** OP07-034 Roronoa Zoro. */
import { describe, expect, it } from 'vitest';
import { at, expectDecision, finishBattle, mk, V } from './helpers-op07g2.ts';

const ID = 'OP07-034';
const attack = (chars: string[]) => {
  const g = mk({ characters: chars });
  g.act({ type: 'attack', attacker: at(g, 'p1', 'characters', ID), target: g.leader('p2') });
  return g;
};

describe('OP07-034 Roronoa Zoro', () => {
  it('[When Attacking]: with 3 or more Characters, gains +2000 power during this turn', () => {
    const g = attack([ID, V.c1, V.c2]);
    expect(g.power(at(g, 'p1', 'characters', ID))).toBe(4000);
    finishBattle(g);
    expect(g.power(at(g, 'p1', 'characters', ID))).toBe(4000); // this turn
    g.act({ type: 'endTurn' });
    expect(g.power(at(g, 'p1', 'characters', ID))).toBe(2000);
  });

  it('4 Characters is fine too', () => {
    const four = attack([ID, V.c1, V.c2, V.c3]);
    expect(four.power(at(four, 'p1', 'characters', ID))).toBe(4000);
  });

  it('with only 2 Characters there is no bonus', () => {
    const g = attack([ID, V.c1]);
    expect(g.power(at(g, 'p1', 'characters', ID))).toBe(2000);
    expectDecision(g, 'block', 'p2');
  });
});
