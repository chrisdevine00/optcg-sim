/**
 * OP01-068 Gecko Moria (Blue Character, cost 4, 5000, Counter +1000, {The Seven Warlords of the Sea}/{Thriller Bark Pirates}).
 * Card text: "[Your Turn] This Character gains [Double Attack] if you have 5 or more cards in your hand.
 * (This card deals 2 damage.)"
 */
import { describe, expect, it } from 'vitest';
import { at, attack, endBattle, hand, playFromHand, pos, VN } from './helpers-op01-ind-g3.ts';

const U = 'OP01-068';
const fill = (n: number): string[] => Array.from({ length: n }, () => VN.c1);
const hasDouble = (g: ReturnType<typeof pos>, who: 'p1' | 'p2' = 'p1') =>
  g.card(at(g, who, 'characters', U)).keywords.includes('Double Attack');
const hit = (g: ReturnType<typeof pos>) => {
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
  endBattle(g);
};

describe('OP01-068 Gecko Moria', () => {
  it('with 5 cards in hand during your turn it has [Double Attack]', () => {
    const g = pos({ characters: [U], hand: fill(5) });
    expect(hasDouble(g)).toBe(true);
  });

  it('with 5 cards in hand its attack on the Leader deals 2 damage', () => {
    const g = pos({ characters: [U], hand: fill(5) });
    hit(g);
    expect(g.life('p2')).toBe(1);
  });

  it('with 6 cards in hand it still has [Double Attack] (5 or more)', () => {
    const g = pos({ characters: [U], hand: fill(6) });
    expect(hasDouble(g)).toBe(true);
    hit(g);
    expect(g.life('p2')).toBe(1);
  });

  it('with 4 cards in hand it has no [Double Attack] and deals 1 damage', () => {
    const g = pos({ characters: [U], hand: fill(4) });
    expect(hasDouble(g)).toBe(false);
    hit(g);
    expect(g.life('p2')).toBe(2);
  });

  it('with an empty hand it deals 1 damage', () => {
    const g = pos({ characters: [U], hand: [] });
    hit(g);
    expect(g.life('p2')).toBe(2);
  });

  it('[Your Turn] only: during the opponent’s turn it does not have [Double Attack]', () => {
    const g = pos({ characters: [U], hand: fill(5) }, { characters: [VN.c1] }, 'p2');
    expect(hasDouble(g)).toBe(false);
  });

  it('the condition is checked live: playing a card from 5 down to 4 removes [Double Attack]', () => {
    const g = pos({ characters: [U], hand: [...fill(4), VN.c2] });
    expect(hasDouble(g)).toBe(true);
    playFromHand(g, VN.c2);
    expect(hand(g)).toHaveLength(4);
    expect(hasDouble(g)).toBe(false);
  });

  it('only your own hand counts: the opponent’s 5 cards do not give it [Double Attack]', () => {
    const g = pos({ characters: [U], hand: fill(4) }, { hand: fill(5) });
    expect(hasDouble(g)).toBe(false);
    hit(g);
    expect(g.life('p2')).toBe(2);
  });

  it('another Character of yours does not gain [Double Attack]', () => {
    const g = pos({ characters: [U, VN.c3], hand: fill(5) });
    expect(g.card(at(g, 'p1', 'characters', VN.c3)).keywords.includes('Double Attack')).toBe(false);
  });
});
