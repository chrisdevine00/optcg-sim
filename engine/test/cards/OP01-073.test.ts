/** OP01-073 Donquixote Doflamingo. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, option, play } from './helpers.ts';
import { cardsOf, finishOrder, mk, V } from './helpers-op01g3.ts';

const ID = 'OP01-073';
const deck = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7];

describe('OP01-073 Donquixote Doflamingo', () => {
  it('has [Blocker] (printed)', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Play] looks at 5 and puts them back on top in the order chosen; the 6th stays below', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expect(expectDecision(g, 'choose', 'p1').options?.map((o) => o.id)).toEqual(['top', 'bottom']);
    option(g, 'top');
    finishOrder(g);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after.slice(0, 5).sort()).toEqual([V.c1, V.c2, V.c3, V.c4, V.c5].sort());
    expect(after.slice(5)).toEqual([V.c6, V.c7]);
  });

  it('QA-OP01 Q58: all 5 go to the bottom together (never 1 on top and 4 below)', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    option(g, 'bottom');
    finishOrder(g);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after.slice(0, 2)).toEqual([V.c6, V.c7]);
    expect(after.slice(2).sort()).toEqual([V.c1, V.c2, V.c3, V.c4, V.c5].sort());
  });

  it('QA-OP01 Q59: with 4 or fewer cards in the deck it looks at all of them', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4] });
    play(g, ID);
    option(g, 'top');
    finishOrder(g);
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(4);
    expect(dec(g)?.kind).toBe('main');
  });
});
