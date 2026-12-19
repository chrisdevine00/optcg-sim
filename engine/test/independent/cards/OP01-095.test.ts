/**
 * OP01-095 Kyoshirou (Purple Character, cost 5, 6000, Counter +1000, {Land of Wano}).
 * Card text: "[On Play] Draw 1 card if you have 8 or more DON!! cards on your field."
 * Q&A: every DON!! card on the field counts: Leader, Characters, Stage and cost area (DON!! given to a
 * Leader or Character included).
 */
import { describe, expect, it } from 'vitest';
import { C4, chars, deck, hand, playFromHand, pos, VN, atMain } from './helpers-op01-ind-g4.ts';

const U = C4.kyoshirou;
const TOP = VN.c3;

/** Kyoshirou in hand; `cost` DON!! in the cost area, `leaderDon` given to the Leader, `charDon` to a Character. */
function game(cost: number, leaderDon = 0, charDon = 0) {
  const g = pos({
    leader: leaderDon ? { card: 'ST01-001', don: leaderDon } : 'ST01-001',
    hand: [U],
    characters: [charDon ? { card: VN.c1, don: charDon } : VN.c1],
    deck: [TOP, VN.c2, VN.c1],
    costArea: { active: cost, rested: 0 },
  });
  playFromHand(g, U);
  return g;
}

describe('OP01-095 Kyoshirou', () => {
  it('with exactly 8 DON!! on the field it draws 1 (the 5 paid for Kyoshirou are rested but still on the field)', () => {
    const g = game(8);
    expect(hand(g)).toEqual([TOP]);
    expect(deck(g)).toHaveLength(2);
    expect(chars(g)).toContain(U);
  });

  it('with 10 DON!! on the field it still draws only 1', () => {
    const g = game(10);
    expect(hand(g)).toEqual([TOP]);
  });

  it('with 7 DON!! it draws nothing', () => {
    const g = game(7);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(3);
  });

  it('(Q&A) DON!! given to the Leader count: 5 in the cost area + 3 on the Leader = 8', () => {
    const g = game(5, 3);
    expect(hand(g)).toEqual([TOP]);
  });

  it('(Q&A) DON!! given to a Character count: 5 in the cost area + 3 on a Character = 8', () => {
    const g = game(5, 0, 3);
    expect(hand(g)).toEqual([TOP]);
  });

  it('given DON!! make up the difference only up to the total: 5 + 2 = 7 draws nothing', () => {
    const g = game(5, 1, 1);
    expect(hand(g)).toEqual([]);
  });

  it('the opponent’s DON!! do not count', () => {
    const g = pos(
      { hand: [U], deck: [TOP, VN.c2], costArea: { active: 5, rested: 0 } },
      { costArea: { active: 10, rested: 0 } },
    );
    playFromHand(g, U);
    expect(hand(g)).toEqual([]);
  });

  it('asks no question and returns to the Main Phase', () => {
    const g = game(8);
    expect(atMain(g, 'p1')).toBe(true);
  });
});
