/**
 * OP03-078 Issho (Black Character, cost 8, 9000, {Navy}).
 * "[DON!! x1] [Your Turn] Give all of your opponent's Characters −3 cost.
 *  [On Play] If your opponent has 6 or more cards in their hand, trash 2 cards from your opponent's hand."
 * Q&A (QA-OP03): the player who activates the [On Play] chooses the 2 cards from the opponent's
 * face-down hand.
 * Scenery (red vanillas): Sai cost 2, Marco cost 3, Kingdew cost 5, Thatch cost 6.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  decider,
  drive,
  hand,
  kind,
  mine,
  theirs,
  trash,
  V,
} from './helpers-op03-ind-g4.ts';

const ISSHO = 'OP03-078';
const H6 = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6];

function played(p2hand: string[]) {
  const g = mine({ hand: [ISSHO] }, { hand: p2hand });
  play(g, g.find('p1', 'hand', ISSHO));
  return g;
}
function withDon(don: number, p2chars: string[] = [V.c5, V.c2], p1chars: string[] = []) {
  return mine({ characters: [{ card: ISSHO, don }, ...p1chars] }, { characters: p2chars });
}
const costOf = (g: ReturnType<typeof withDon>, id: string, p: 'p1' | 'p2' = 'p2') =>
  g.card(g.find(p, 'characters', id)).cost;

describe('OP03-078 Issho: [DON!! x1] [Your Turn] −3 cost to all opposing Characters; [On Play] hand trash', () => {
  it('[On Play] with 6 cards in the opponent’s hand: 2 of them are trashed, leaving 4', () => {
    const g = played(H6);
    drive(g, 'p1');
    expect(hand(g, 'p2')).toHaveLength(4);
    expect(trash(g, 'p2')).toHaveLength(2);
  });

  // QA-OP03: the activating player chooses the 2 cards from the opponent's face-down hand.
  it.fails(
    'QA-OP03: I am asked to choose the 2 cards (the opponent’s cost-5 and cost-6 cards)',
    () => {
      const g = played(H6);
      expect(kind(g)).toBe('choose');
      expect(decider(g)).toBe('p1');
      drive(g, 'p1', { want: [g.find('p2', 'hand', V.c5), g.find('p2', 'hand', V.c6)] });
      expect(trash(g, 'p2').sort()).toEqual([V.c5, V.c6].sort());
    },
  );

  it('[On Play] with 7 cards in hand: exactly 2 are trashed', () => {
    const g = played([...H6, V.c7]);
    drive(g, 'p1');
    expect(hand(g, 'p2')).toHaveLength(5);
  });

  it('[On Play] with 5 cards in hand: nothing is trashed (the limit is 6 or more)', () => {
    const g = played(H6.slice(0, 5));
    drive(g, 'p1');
    expect(hand(g, 'p2')).toHaveLength(5);
    expect(trash(g, 'p2')).toEqual([]);
    expect(kind(g)).toBe('main');
  });

  it('[On Play] trashes from the opponent’s hand, not mine', () => {
    const g = mine({ hand: [ISSHO, V.c1, V.c2] }, { hand: H6 });
    play(g, g.find('p1', 'hand', ISSHO));
    drive(g, 'p1');
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('[DON!! x1] [Your Turn]: with 1 DON!! given, every opposing Character gets −3 cost', () => {
    const g = withDon(1);
    expect(costOf(g, V.c5)).toBe(2);
    expect(costOf(g, V.c2)).toBe(0);
  });

  it('with no DON!! given the −3 cost is not active', () => {
    const g = withDon(0);
    expect(costOf(g, V.c5)).toBe(5);
    expect(costOf(g, V.c2)).toBe(2);
  });

  it('the −3 cost does not apply to my own Characters', () => {
    const g = withDon(1, [V.c5], [V.c4]);
    expect(costOf(g, V.c4, 'p1')).toBe(4);
  });

  it('[Your Turn]: on the opponent’s turn the opposing Characters have their normal cost', () => {
    const g = theirs({ characters: [{ card: ISSHO, don: 1 }] }, { characters: [V.c5] });
    expect(costOf(g as never, V.c5)).toBe(5);
  });

  it('cost never goes below 0: a cost-2 Character with −3 has cost 0', () => {
    const g = withDon(1, [V.c2]);
    expect(costOf(g, V.c2)).toBe(0);
    expect(chars(g, 'p2')).toEqual([V.c2]);
  });
});
