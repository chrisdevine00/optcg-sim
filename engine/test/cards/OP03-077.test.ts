/** OP03-077 Charlotte Linlin (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, don, expectDecision, hand, pick, trash, V } from './helpers.ts';
import { ids, mk, PLAIN_BLUE } from './helpers-op03g1.ts';

const ID = 'OP03-077';
const pos = (p1: object = {}, donGiven = 2) =>
  mk(
    {
      leader: { card: ID, don: donGiven },
      costArea: { active: 8, rested: 0 },
      hand: [V.c1, V.c2],
      life: [V.c3],
      deck: [V.c4, V.c5, V.c6],
      ...p1,
    },
    { leader: PLAIN_BLUE },
  );
const attack = (g: ReturnType<typeof pos>) =>
  g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
/** Pay the cost: accept, trash V.c1. */
const payCost = (g: ReturnType<typeof pos>) => {
  expectDecision(g, 'optional', 'p1');
  accept(g);
  pick(g, [g.find('p1', 'hand', V.c1)]);
};

describe('OP03-077 Charlotte Linlin', () => {
  it('[DON!! x2][When Attacking]: rest 2 DON!!, trash 1 card: with 1 or less Life, add up to 1 card from the top of your deck to the top of your Life', () => {
    const g = pos();
    attack(g);
    payCost(g);
    expectDecision(g, 'optional', 'p1'); // "up to 1"
    accept(g);
    expect(ids(g, 'p1', 'life')).toEqual([V.c4, V.c3]);
    expect(ids(g, 'p1', 'deck')).toEqual([V.c5, V.c6]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 2 });
  });

  it('works with no Life at all', () => {
    const g = pos({ life: [] });
    attack(g);
    payCost(g);
    accept(g);
    expect(ids(g, 'p1', 'life')).toEqual([V.c4]);
  });

  it('with 2 or more Life the cost is paid and nothing is added (the "If" is an effect condition)', () => {
    const g = pos({ life: [V.c3, V.c3] });
    attack(g);
    payCost(g);
    expect(dec(g)?.kind).toBe('block');
    expect(ids(g, 'p1', 'life')).toEqual([V.c3, V.c3]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(ids(g, 'p1', 'deck')).toEqual([V.c4, V.c5, V.c6]);
  });

  it('"up to 1": may add nothing after paying the cost', () => {
    const g = pos();
    attack(g);
    payCost(g);
    decline(g);
    expect(ids(g, 'p1', 'life')).toEqual([V.c3]);
    expect(ids(g, 'p1', 'deck')).toHaveLength(3);
  });

  it('the cost may be declined: no DON!! is rested and no card trashed', () => {
    const g = pos();
    attack(g);
    decline(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(don(g, 'p1')).toMatchObject({ active: 8, rested: 0 });
    expect(dec(g)?.kind).toBe('block');
  });

  it('with only 1 DON!! given the ability does not fire', () => {
    const g = pos({}, 1);
    attack(g);
    expect(dec(g)?.kind).toBe('block');
  });
});
