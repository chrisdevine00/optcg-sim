/**
 * OP01-077 Perona (Blue Character, cost 1, 2000, Counter +1000, {Thriller Bark Pirates}).
 * Card text: "[On Play] Look at 5 cards from the top of your deck and place them at the top or
 * bottom of the deck in any order."
 * Q&A: with 4 or fewer cards in the deck the effect still activates. The 5 cards go together to the
 * top or together to the bottom.
 */
import { describe, expect, it } from 'vitest';
import {
  atMain,
  C4,
  chars,
  deck,
  hand,
  kind,
  orderAny,
  placeAt,
  playFromHand,
  pos,
  restedDon,
  VN,
  decision,
} from './helpers-op01-ind-g4.ts';

const U = C4.perona;
const D = ['OP01-023', 'P-015', 'ST06-009', 'OP01-018', 'OP02-006', 'OP02-007', 'OP02-020'];

function play(d: string[]) {
  const g = pos({ hand: [U], deck: d });
  playFromHand(g, U);
  return g;
}

describe('OP01-077 Perona', () => {
  it('[On Play]: asks where the 5 looked-at cards go (top or bottom)', () => {
    const g = play(D);
    expect(kind(g)).toBe('choose');
    expect(
      decision(g)
        ?.options?.map((o) => o.id)
        .sort(),
    ).toEqual(['bottom', 'top']);
  });

  it('all 5 at the bottom: the 6th and 7th cards become the top of the deck', () => {
    const g = play(D);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(deck(g).slice(0, 2)).toEqual([D[5], D[6]]);
    expect(deck(g).slice(2).sort()).toEqual(D.slice(0, 5).sort());
    expect(deck(g)).toHaveLength(7);
  });

  it('all 5 on top: the deck holds the same 5 cards on top and the 6th and 7th follow', () => {
    const g = play(D);
    placeAt(g, 'top');
    orderAny(g);
    expect(deck(g).slice(0, 5).sort()).toEqual(D.slice(0, 5).sort());
    expect(deck(g).slice(5)).toEqual([D[5], D[6]]);
  });

  it('only the top 5 cards are touched: the 6th card is never moved among them', () => {
    const g = play(D);
    placeAt(g, 'top');
    orderAny(g);
    expect(deck(g)[5]).toBe(D[5]);
    expect(deck(g)).toHaveLength(7);
  });

  it('it is not a draw and nothing is added to the hand', () => {
    const g = play(D);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(hand(g)).toEqual([]);
    expect(chars(g)).toEqual([U]);
  });

  it('(Q&A) the 5 cards cannot be split: one choice of top or bottom covers all of them', () => {
    const g = play(D);
    placeAt(g, 'bottom');
    // after the single top-or-bottom answer only the ordering remains, never a second placement
    for (let i = 0; i < 12 && kind(g) === 'order'; i++)
      g.act(g.legal().find((a) => a.type === 'order')!);
    expect(
      g
        .legal()
        .some((a) => a.type === 'pick' && typeof a.choice === 'object' && 'option' in a.choice),
    ).toBe(false);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('(Q&A) with only 4 cards in the deck the effect still activates and all 4 are placed', () => {
    const g = play(D.slice(0, 4));
    expect(kind(g)).toBe('choose');
    placeAt(g, 'bottom');
    orderAny(g);
    expect(deck(g).sort()).toEqual(D.slice(0, 4).sort());
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('the cost of 1 is paid and the opponent’s deck is untouched', () => {
    const g = pos({ hand: [U], deck: D }, { deck: [VN.c2, VN.c3, VN.c1] });
    playFromHand(g, U);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(restedDon(g, 'p1')).toBe(1);
    expect(deck(g, 'p2')).toEqual([VN.c2, VN.c3, VN.c1]);
  });
});
