/** OP06-045 Kuzan. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, pick, play, V } from './helpers.ts';
import { mk } from './helpers-op06g2.ts';
import { finishOrder } from './helpers-luffyace.ts';

const ID = 'OP06-045';

describe('OP06-045 Kuzan', () => {
  it('[On Play] draws 2, then places 2 cards from your hand at the bottom of your deck', () => {
    const g = mk({ hand: [ID, V.c1], deck: [V.c2, V.c3, V.c4, V.c5] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    // Hand: V.c1, V.c2, V.c3; exactly 2 of the three (the drawn cards included) are chosen.
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c3)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(g.zone('p1', 'deck')).toHaveLength(4);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c1, V.c3].sort());
  });

  it('the order of the 2 placed cards is chosen by you', () => {
    const g = mk({ hand: [ID], deck: [V.c2, V.c3, V.c4] });
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c2), g.find('p1', 'hand', V.c3)]);
    expect(dec(g)?.kind).toBe('order');
    const orders = g.legal().filter((a) => a.type === 'order');
    expect(orders.length).toBeGreaterThan(1);
    g.act(orders[orders.length - 1]!);
    expect(g.zone('p1', 'deck').slice(-2)).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
