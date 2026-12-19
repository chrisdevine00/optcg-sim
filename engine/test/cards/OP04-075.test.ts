/** OP04-075 Nez-Palm Cannon. */
import { describe, expect, it } from 'vitest';
import { addMost, don, none, pick, V } from './helpers.ts';
import { BW_LEADER, ca, counterStep, useCounter } from './helpers-op04g4.ts';
import { damageWith } from './helpers-op04g3.ts';

const ID = 'OP04-075';
const under = (life: number) =>
  counterStep({
    leader: BW_LEADER,
    hand: [ID],
    characters: [V.c3],
    life: Array.from({ length: life }, () => V.c1),
    costArea: ca(3),
  });

describe('OP04-075 Nez-Palm Cannon', () => {
  it('[Counter] +6000 this battle, then with 2 or less Life add 1 rested DON!!', () => {
    const g = under(2);
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000 + 6000);
    addMost(g);
    // 3 active, 3 paid for the Event (cost 3) => 0 active; +1 rested DON!!
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 4, deck: 6 });
  });

  it('boundary: with 3 Life no DON!! is added', () => {
    const g = under(3);
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000 + 6000);
    expect(don(g, 'p1')).toMatchObject({ rested: 3, deck: 7 });
  });

  it('the +6000 can go to a Character, and the DON!! still comes with 0 Life', () => {
    const g = under(0);
    useCounter(g, ID);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000 + 6000);
    addMost(g);
    expect(don(g, 'p1').rested).toBe(4);
  });

  it('"up to 1": no target, but the DON!! effect still resolves', () => {
    const g = under(1);
    useCounter(g, ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    addMost(g);
    expect(don(g, 'p1').rested).toBe(4);
  });

  it('[Trigger] add up to 1 DON!! card and set it as active', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: true });
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 0 });
  });
});
