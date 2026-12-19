/** OP03-014 Monkey.D.Garp. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, V } from './helpers.ts';
import { attackLeader, canPick, ids, mk, PLAIN_BLUE } from './helpers-op03g1.ts';

const ID = 'OP03-014';
const RED1 = 'OP01-010'; // Red, cost 1, vanilla
const RED2 = 'OP01-012'; // Red, cost 2, vanilla
const start = (hand: string[]) => {
  const g = mk({ characters: [ID], hand }, { leader: PLAIN_BLUE });
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP03-014 Monkey.D.Garp', () => {
  it('[When Attacking]: play up to 1 red Character card with a cost of 1 from your hand', () => {
    const g = start([RED1, V.c1, RED2]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', RED1)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID, RED1]);
    expect(hand(g, 'p1')).toEqual([V.c1, RED2]);
  });

  it('only a red Character with a cost of exactly 1 is offered (not purple cost 1, not red cost 2)', () => {
    const g = start([RED1, V.c1, RED2]);
    expect(canPick(g, g.find('p1', 'hand', RED1))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', RED2))).toBe(false);
  });

  it('"up to 1": may play nothing', () => {
    const g = start([RED1]);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('with no card to play the question is still asked (no prompt depends on the hand) and nothing happens', () => {
    const g = start([V.c1]);
    none(g);
    expect(dec(g)?.kind).toBe('block');
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });
});
