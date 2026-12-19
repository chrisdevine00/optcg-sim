/** OP03-053 Yosaku & Johnny. */
import { describe, expect, it } from 'vitest';
import { ca, deckOf, mk } from './helpers-op03g3.ts';

const ID = 'OP03-053';
const power = (deck: number, don: number) => {
  const g = mk({ characters: [{ card: ID, don }], deck: deckOf(deck), costArea: ca(5) });
  return g.power(g.find('p1', 'characters', ID))!;
};

describe('OP03-053 Yosaku & Johnny', () => {
  it('[DON!! x1] with 20 or less cards in your deck: +2000 power', () => {
    expect(power(20, 1)).toBe(power(21, 1) + 2000);
  });

  it('without a DON!! given there is no bonus, whatever the deck', () => {
    expect(power(20, 0)).toBe(3000);
    expect(power(5, 0)).toBe(3000);
  });

  it('with 21 or more cards in your deck there is no bonus', () => {
    expect(power(21, 1)).toBe(power(21, 0) + 1000); // only the DON!! +1000
  });

  it('more DON!! given still adds the +2000 once', () => {
    expect(power(20, 2)).toBe(power(21, 2) + 2000);
  });
});
