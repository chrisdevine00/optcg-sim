/** OP05-015 Belo Betty. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, cardsOf, finishOrder, mk } from './helpers-a09g1.ts';

const ID = 'OP05-015';
const RA5 = 'OP05-012';
const RA4 = 'EB05-041';
const deck = [V.c1, RA5, ID, RA4, V.c2, V.c3];

describe('OP05-015 Belo Betty', () => {
  it('[On Play]: look at 5, add up to 1 {Revolutionary Army} card other than [Belo Betty] to hand, the rest to the bottom', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', RA5))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', RA4))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false); // another [Belo Betty]
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', RA4)]);
    expect(hand(g, 'p1')).toEqual([RA4]);
    finishOrder(g);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after[0]).toBe(V.c3); // the 6th card was not looked at
    expect([...after.slice(1)].sort()).toEqual([V.c1, RA5, ID, V.c2].sort());
  });

  it('may take nothing (CR 8-4-4-2)', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(deck.length);
  });

  it('takes at most 1 although two qualifying cards are in the 5', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    pick(g, [g.find('p1', 'deck', RA5)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([RA5]);
  });

  it('only the top 5 are looked at: a qualifying card in 6th place is not offered', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4, V.c5, RA5] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', RA5))).toBe(false);
    none(g);
    finishOrder(g);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(RA5);
  });
});
