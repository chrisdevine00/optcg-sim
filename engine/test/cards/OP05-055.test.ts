/** OP05-055 X.Drake ([Blocker]; [On Play] look at 5). */
import { describe, expect, it } from 'vitest';
import { cardsOf, finishOrder } from './helpers-a09g1.ts';
import { dec, expectDecision, hand, mk, option, play, V } from './helpers-op05g2.ts';

const ID = 'OP05-055';
const deck = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7];

describe('OP05-055 X.Drake', () => {
  it('has [Blocker] (printed)', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Play]: looks at 5 and puts them back on top (in the order chosen); the 6th card stays below', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options?.map((o) => o.id)).toEqual(['top', 'bottom']);
    option(g, 'top');
    finishOrder(g);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after.slice(0, 5).sort()).toEqual([V.c1, V.c2, V.c3, V.c4, V.c5].sort());
    expect(after.slice(5)).toEqual([V.c6, V.c7]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('all 5 can go to the bottom; the 6th card becomes the top', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    option(g, 'bottom');
    finishOrder(g);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after.slice(0, 2)).toEqual([V.c6, V.c7]);
    expect(after.slice(2).sort()).toEqual([V.c1, V.c2, V.c3, V.c4, V.c5].sort());
  });

  it('with fewer than 5 cards in the deck it looks at all of them', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3] });
    play(g, ID);
    option(g, 'bottom');
    finishOrder(g);
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(3);
    expect(dec(g)?.kind).toBe('main');
  });
});
