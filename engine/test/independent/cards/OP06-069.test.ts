/**
 * OP06-069 Vinsmoke Reiju (Character, Purple, cost 4, 5000, Counter +1000, {The Vinsmoke Family}/
 * {GERMA 66}).
 *
 * Card text: "[On Play] If the number of DON!! cards on your field is equal to or less than the number
 * on your opponent's field and you have 5 or less cards in your hand, draw 2 cards."
 *
 * Rules: both conditions are read when the effect resolves, after this card has left the hand;
 * rested DON!! count as on the field (CR 3-9).
 */
import { describe, expect, it } from 'vitest';
import { deck, hand, kind, playCard, start, V } from './helpers-op06-ind-g3.ts';

const ID = 'OP06-069';
const TOP = 'OP02-060'; // top-of-deck marker (Blue vanilla)

function game(
  extraHand: number,
  o: { mine?: { active: number; rested: number }; opp?: { active: number; rested: number } } = {},
) {
  return start({
    p1: {
      hand: [ID, ...Array.from({ length: extraHand }, () => V.c1)],
      deck: [TOP, TOP, V.c2, V.c2, V.c2],
    },
    mineDon: o.mine,
    oppDon: o.opp,
  });
}

describe('OP06-069 Vinsmoke Reiju: [On Play] DON!! condition and 5 or less cards in hand: draw 2', () => {
  it('equal DON!! and 3 other cards in hand: draws 2', () => {
    const g = game(3);
    playCard(g, ID);
    expect(hand(g)).toHaveLength(5);
    expect(deck(g)).toHaveLength(3);
  });

  it('draws from the top of the deck, exactly 2', () => {
    const g = game(0);
    playCard(g, ID);
    expect(hand(g)).toEqual([TOP, TOP]);
    expect(deck(g)).toEqual([V.c2, V.c2, V.c2]);
  });

  it('boundary: 5 other cards in hand (5 after this card left the hand) still draws', () => {
    const g = game(5);
    playCard(g, ID);
    expect(hand(g)).toHaveLength(7);
  });

  it('6 cards in hand when it resolves: no draw', () => {
    const g = game(6);
    playCard(g, ID);
    expect(hand(g)).toHaveLength(6);
    expect(deck(g)).toHaveLength(5);
    expect(kind(g)).toBe('main');
  });

  it('more DON!! than the opponent (10 v 6): no draw', () => {
    const g = game(2, { opp: { active: 6, rested: 0 } });
    playCard(g, ID);
    expect(hand(g)).toHaveLength(2);
  });

  it('fewer DON!! than the opponent (8 v 10): draws', () => {
    const g = game(2, { mine: { active: 8, rested: 0 } });
    playCard(g, ID);
    expect(hand(g)).toHaveLength(4);
  });

  it('rested DON!! count: paying 4 leaves 6 active + 4 rested, still 10 v 10, so it draws', () => {
    const g = game(1);
    playCard(g, ID);
    expect(hand(g)).toHaveLength(3);
  });

  it('both conditions failing: no draw', () => {
    const g = game(6, { opp: { active: 6, rested: 0 } });
    playCard(g, ID);
    expect(hand(g)).toHaveLength(6);
  });

  it('the draw is not optional and asks nothing: the game is back at Main at once', () => {
    const g = game(2);
    playCard(g, ID);
    expect(kind(g)).toBe('main');
  });
});
