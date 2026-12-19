/**
 * OP04-048 Sasaki (Blue Character, cost 3, 4000, Counter +2000, {Animal Kingdom Pirates}).
 * "[On Play] Return all cards in your hand to your deck and shuffle your deck. Then, draw cards equal
 * to the number you returned to your deck."
 */
import { describe, expect, it } from 'vitest';
import {
  activeDon,
  atMain,
  chars,
  deck,
  hand,
  playFromHand,
  pos,
  sorted,
} from './helpers-st37-38.ts';

const SASAKI = 'OP04-048';
const A = 'OP01-023';
const B = 'OP02-007';
const C = 'OP02-020';
const D = 'OP01-018';
const FILL = 'ST05-007';

const rest = (a: string[], b: string[]) => {
  const left = [...a];
  for (const x of b) left.splice(left.indexOf(x), 1);
  return left;
};

describe('OP04-048 Sasaki', () => {
  it('returns the whole hand and draws the same number: hand size is unchanged', () => {
    const g = pos({ hand: [SASAKI, A, B, C], deck: Array(10).fill(FILL) });
    playFromHand(g, SASAKI);
    expect(hand(g)).toHaveLength(3);
    expect(deck(g)).toHaveLength(10);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('every card of the hand goes into the deck pool: the 13 cards are conserved between hand and deck', () => {
    const g = pos({ hand: [SASAKI, A, B, C], deck: Array(10).fill(FILL) });
    playFromHand(g, SASAKI);
    const all = sorted([...hand(g), ...deck(g)]);
    expect(all).toEqual(sorted([A, B, C, ...Array(10).fill(FILL)]));
  });

  it('Sasaki itself is on the field, not in hand or deck, so it is not counted or returned', () => {
    const g = pos({ hand: [SASAKI, A, B], deck: Array(8).fill(FILL) });
    playFromHand(g, SASAKI);
    expect(chars(g)).toEqual([SASAKI]);
    expect(hand(g)).toHaveLength(2);
    expect(deck(g)).toHaveLength(8);
    expect(hand(g)).not.toContain(SASAKI);
    expect(deck(g)).not.toContain(SASAKI);
  });

  it('draw happens after the return: a 1-card deck with a 3-card hand ends with 3 in hand, 1 in deck', () => {
    // If the engine drew first it would draw 3 from a 1-card deck and lose.
    const g = pos({ hand: [SASAKI, A, B, C], deck: [FILL] });
    playFromHand(g, SASAKI);
    expect(g.zone('p1', 'hand')).toHaveLength(3);
    expect(deck(g)).toHaveLength(1);
    expect(sorted([...hand(g), ...deck(g)])).toEqual(sorted([A, B, C, FILL]));
  });

  it('an empty hand (Sasaki was the only card) returns 0 and draws 0', () => {
    const g = pos({ hand: [SASAKI], deck: [FILL, FILL, FILL] });
    playFromHand(g, SASAKI);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toEqual([FILL, FILL, FILL]);
    expect(chars(g)).toEqual([SASAKI]);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('a large hand returns and draws all of it (5 cards)', () => {
    const g = pos({ hand: [SASAKI, A, B, C, D, FILL], deck: Array(6).fill('OP02-060') });
    playFromHand(g, SASAKI);
    expect(hand(g)).toHaveLength(5);
    expect(deck(g)).toHaveLength(6);
    expect(sorted([...hand(g), ...deck(g)])).toEqual(
      sorted([A, B, C, D, FILL, ...Array(6).fill('OP02-060')]),
    );
  });

  it('the cards drawn are not a fixed set: the hand is exactly the returned cards only if the deck holds nothing else', () => {
    // With a 1-card deck, the 4 cards (3 returned + 1) are shuffled and 3 drawn. The hand is a
    // sub-multiset of the pool, whatever the shuffle gave.
    const g = pos({ hand: [SASAKI, A, B, C], deck: [FILL] });
    playFromHand(g, SASAKI);
    const pool = [A, B, C, FILL];
    expect(rest(pool, hand(g))).toHaveLength(1);
  });

  it('pays the 3 cost: 7 of 10 DON!! stay active', () => {
    const g = pos({ hand: [SASAKI, A], deck: Array(5).fill(FILL) });
    playFromHand(g, SASAKI);
    expect(activeDon(g, 'p1')).toBe(7);
  });

  it("does not touch the opponent's hand, deck or Life", () => {
    const g = pos(
      { hand: [SASAKI, A, B], deck: Array(5).fill(FILL) },
      { hand: [C, D], deck: Array(5).fill('OP02-060') },
    );
    playFromHand(g, SASAKI);
    expect(hand(g, 'p2')).toEqual([C, D]);
    expect(deck(g, 'p2')).toEqual(Array(5).fill('OP02-060'));
    expect(g.life('p2')).toBe(3);
  });

  it('is not optional and asks nothing: no decision other than Main follows', () => {
    const g = pos({ hand: [SASAKI, A, B, C, D], deck: Array(5).fill(FILL) });
    playFromHand(g, SASAKI);
    expect(atMain(g, 'p1')).toBe(true);
    expect(hand(g)).toHaveLength(4);
  });
});
