/**
 * P-046 Yamato (Purple Character, cost 1, 2000, Counter +1000).
 * Card text: "[On Play] You may place all cards in your hand at the bottom of your deck in any order.
 * If you do, draw cards equal to the number you placed at the bottom of your deck."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  C,
  decline,
  kind,
  LD,
  myTurn,
  offered,
  playFromHand,
  settleOrder,
  side,
  times,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-046';

/** Hand: Yamato plus `hand`. Deck: 15 Gordon (top first). */
function play(hand: string[]) {
  const g = myTurn(
    side(LD.luffy, C.gordon, { hand: [ME, ...hand], costArea: { active: 5, rested: 0 } }),
    side(LD.kaido, C.mohji),
  );
  playFromHand(g, ME);
  return g;
}
const hand = (g: ReturnType<typeof play>) =>
  g
    .zone('p1', 'hand')
    .map((c) => c.card)
    .sort();
const deck = (g: ReturnType<typeof play>) => g.zone('p1', 'deck').map((c) => c.card);

describe('P-046 Yamato [On Play]: place hand at bottom, draw that many', () => {
  it('accepting with 3 other cards: they go to the deck bottom and 3 are drawn', () => {
    const g = play([C.c2, C.c3, C.c4]);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    settleOrder(g);
    expect(hand(g)).toEqual(times(3, C.gordon));
    expect(deck(g)).toHaveLength(15);
    expect(deck(g).slice(-3).sort()).toEqual([C.c2, C.c3, C.c4].sort());
  });

  it('draws come from the top of the deck, not the cards just placed at the bottom', () => {
    const g = play([C.c2]);
    accept(g);
    settleOrder(g);
    expect(hand(g)).toEqual([C.gordon]);
    expect(deck(g).at(-1)).toBe(C.c2);
  });

  it('draws exactly as many as were placed (1 card -> 1 draw)', () => {
    const g = play([C.c5]);
    accept(g);
    settleOrder(g);
    expect(hand(g)).toHaveLength(1);
    expect(deck(g)).toHaveLength(15);
  });

  it('"all cards": the whole hand is placed, none is kept (4 cards)', () => {
    const g = play([C.c2, C.c3, C.c4, C.c5]);
    accept(g);
    settleOrder(g);
    expect(hand(g)).toEqual(times(4, C.gordon));
    expect(deck(g).slice(-4).sort()).toEqual([C.c2, C.c3, C.c4, C.c5].sort());
  });

  it('"You may": declining keeps the hand and the deck unchanged', () => {
    const g = play([C.c2, C.c3]);
    decline(g);
    expect(hand(g)).toEqual([C.c2, C.c3].sort());
    expect(deck(g)).toEqual(times(15, C.gordon));
  });

  it('the cards go to the bottom, not the top', () => {
    const g = play([C.c2, C.c3]);
    accept(g);
    settleOrder(g);
    expect(deck(g)[0]).toBe(C.gordon);
    expect(deck(g).at(-1)).not.toBe(C.gordon);
  });

  it('empty hand after playing Yamato: nothing is placed or drawn', () => {
    const g = play([]);
    if (kind(g) === 'optional') accept(g);
    settleOrder(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(15);
  });

  it('the placed cards are not trashed', () => {
    const g = play([C.c2, C.c3]);
    accept(g);
    settleOrder(g);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('Yamato stays on the field', () => {
    const g = play([C.c2]);
    accept(g);
    settleOrder(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });
});
