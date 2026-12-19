/** OP01-011 Gordon. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, pick, play, V } from './helpers.ts';
import { mk } from './helpers-a09g1.ts';

const ID = 'OP01-011';
const start = (others: string[]) => {
  const g = mk({ hand: [ID, ...others], deck: [V.c3, V.c1, V.c1] });
  play(g, ID);
  return g;
};

describe('OP01-011 Gordon', () => {
  it('[On Play] you may place 1 card from your hand at the bottom of your deck: draw 1 card', () => {
    const g = start([V.c1, V.c2]);
    accept(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c2);
    expect(hand(g, 'p1').sort()).toEqual([V.c1, V.c3].sort());
  });

  it('declining the cost: nothing is placed and nothing is drawn', () => {
    const g = start([V.c1]);
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it('QA-OP01 Q8: with an empty hand the cost cannot be paid, so nothing is drawn', () => {
    const g = start([]);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it('the placed card may be any card of the hand, and the drawn card is the old top of the deck', () => {
    const g = start([V.c1]);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([V.c1, V.c1, V.c1]);
  });
});
