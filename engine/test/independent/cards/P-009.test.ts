/**
 * P-009 Trafalgar Law (Blue Character, cost 6, 7000, no Counter, <Slash>, {Heart Pirates}/{Supernovas}).
 * "[On Play] If your opponent has 6 or more cards in their hand, your opponent adds 1 card from their Life
 *  area to their hand."
 * Official Q&A: it cannot be skipped; with no Life cards the opponent does not lose.
 */
import { describe, expect, it } from 'vitest';
import {
  chars,
  count,
  drive,
  hand,
  kind,
  LD,
  mine,
  play,
  result,
  V,
} from './helpers-st0109-ind-g6.ts';

const L = 'P-009';
const HAND = (n: number) => [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7].slice(0, n);

function cast(oppHand: number, oppLife = 4) {
  const g = mine(
    { leader: LD.luffy, hand: [L] },
    {
      leader: LD.luffy,
      hand: HAND(oppHand),
      life: [V.c1, V.c2, V.c3, V.c4].slice(0, oppLife),
    },
  );
  play(g, g.find('p1', 'hand', L));
  if (kind(g) !== 'main') drive(g, 'p2');
  return g;
}

describe('P-009 Trafalgar Law', () => {
  it('opponent with 6 cards in hand adds 1 Life card to hand', () => {
    const g = cast(6);
    expect(count(g, 'p2', 'life')).toBe(3);
    expect(hand(g, 'p2')).toHaveLength(7);
  });

  it('opponent with 7 cards in hand also adds 1 Life card', () => {
    const g = cast(7);
    expect(count(g, 'p2', 'life')).toBe(3);
    expect(hand(g, 'p2')).toHaveLength(8);
  });

  it('opponent with only 5 cards in hand: nothing happens', () => {
    const g = cast(5);
    expect(count(g, 'p2', 'life')).toBe(4);
    expect(hand(g, 'p2')).toHaveLength(5);
  });

  it('opponent with an empty hand: nothing happens', () => {
    const g = cast(0);
    expect(count(g, 'p2', 'life')).toBe(4);
  });

  it('only 1 Life card moves, not more', () => {
    const g = cast(6);
    expect(count(g, 'p2', 'life')).toBe(3);
  });

  it('Q&A: it is mandatory; I am not asked whether to use it', () => {
    const g = mine(
      { leader: LD.luffy, hand: [L] },
      { leader: LD.luffy, hand: HAND(6), life: [V.c1, V.c2] },
    );
    play(g, g.find('p1', 'hand', L));
    expect(g.decider === 'p1' && kind(g) === 'optional').toBe(false);
    drive(g, 'p2');
    expect(count(g, 'p2', 'life')).toBe(1);
  });

  it('Q&A: with 6 cards in hand and no Life the opponent does not lose', () => {
    const g = cast(6, 0);
    expect(count(g, 'p2', 'life')).toBe(0);
    expect(result(g)).toBeNull();
    expect(hand(g, 'p2')).toHaveLength(6);
  });

  it('Law stays on the field as a 7000 power Character', () => {
    const g = cast(6);
    expect(chars(g, 'p1')).toEqual([L]);
    expect(g.power(g.find('p1', 'characters', L))).toBe(7000);
  });
});
