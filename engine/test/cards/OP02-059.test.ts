/** OP02-059 Boa Hancock. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, none, pick, trash, V } from './helpers.ts';
import { attackLeader, choose, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-059';
const start = (handCards: string[]) => {
  const g = mk(RED, { characters: [ID], hand: handCards });
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP02-059 Boa Hancock', () => {
  it('[When Attacking]: draws 1, trashes 1, then trashes up to 3 more cards from the hand', () => {
    const g = start([V.c1, V.c2, V.c3]);
    expect(hand(g, 'p1')).toHaveLength(4); // drew 1
    expectDecision(g, 'choose', 'p1');
    choose(g, g.find('p1', 'hand', V.c1)); // the mandatory 1
    expect(trash(g, 'p1')).toEqual([V.c1]);
    pick(g, [g.find('p1', 'hand', V.c2), g.find('p1', 'hand', V.c3)]);
    expect(trash(g, 'p1').sort()).toEqual([V.c1, V.c2, V.c3].sort());
    expect(hand(g, 'p1')).toEqual([BLUE]);
  });

  it('"up to 3": may trash 0 cards (Q38)', () => {
    const g = start([V.c1, V.c2]);
    choose(g, g.find('p1', 'hand', V.c1));
    none(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('at most 3 cards can be trashed by the second step', () => {
    const g = start([V.c1, V.c2, V.c3, V.c4, V.c5]);
    choose(g, g.find('p1', 'hand', V.c1));
    pick(g, [g.find('p1', 'hand', V.c2), g.find('p1', 'hand', V.c3), g.find('p1', 'hand', V.c4)]);
    expect(trash(g, 'p1')).toHaveLength(4);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('the second step can reach the card just drawn', () => {
    const g = start([]);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    choose(g, g.find('p1', 'hand', BLUE));
    expect(hand(g, 'p1')).toEqual([]);
  });
});
