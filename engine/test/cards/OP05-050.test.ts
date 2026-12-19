/** OP05-050 Hina. */
import { describe, expect, it } from 'vitest';
import { BLUE, cardsIn, dec, hand, mk, play, V } from './helpers-op05g2.ts';

const ID = 'OP05-050';

describe('OP05-050 Hina', () => {
  const cards = (n: number) => Array.from({ length: n }, () => BLUE);
  const run = (others: number) => {
    const g = mk({ hand: [ID, ...cards(others)], deck: [V.c1, V.c2, V.c3] });
    play(g, ID);
    return g;
  };

  it('[On Play]: draws 1 card if you have 5 or less cards in your hand', () => {
    const g = run(3);
    expect(hand(g, 'p1')).toHaveLength(4);
    expect(hand(g, 'p1')).toContain(V.c1);
    expect(cardsIn(g, 'p1', 'deck')).toEqual([V.c2, V.c3]);
  });

  it('boundary: exactly 5 cards in hand (after playing Hina) still draws', () => {
    const g = run(5);
    expect(hand(g, 'p1')).toHaveLength(6);
  });

  it('with 6 cards in hand (after playing Hina) nothing is drawn', () => {
    const g = run(6);
    expect(hand(g, 'p1')).toHaveLength(6);
    expect(cardsIn(g, 'p1', 'deck')).toEqual([V.c1, V.c2, V.c3]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('an empty hand also draws', () => {
    const g = run(0);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });
});
