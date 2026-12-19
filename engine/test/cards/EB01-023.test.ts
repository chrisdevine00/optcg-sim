/** EB01-023 Edward Weevil. */
import { describe, expect, it } from 'vitest';
import { hand, play, V } from './helpers.ts';
import { mk } from './helpers-eb01g1.ts';

const ID = 'EB01-023';

describe('EB01-023 Edward Weevil', () => {
  it('[On Play]: draws 1 card', () => {
    const g = mk({ hand: [ID], deck: [V.c2, V.c3] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(g.zone('p1', 'deck')).toHaveLength(1);
  });

  it('draws exactly 1 (not 2) and nothing else happens', () => {
    const g = mk({ hand: [ID, V.c1], deck: [V.c2, V.c3, V.c4] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
  });

  it('the card is a Character that stays on the field', () => {
    const g = mk({ hand: [ID], deck: [V.c2] });
    play(g, ID);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('must not draw before it is played', () => {
    const g = mk({ hand: [ID], deck: [V.c2] });
    expect(hand(g, 'p1')).toEqual([ID]);
  });
});
