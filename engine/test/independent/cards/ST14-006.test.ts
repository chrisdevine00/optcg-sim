/**
 * ST14-006 Nami (Black Character, cost 3, 2000, Counter +1000, {Straw Hat Crew}).
 * "[Blocker] [On Play] If you have 6 or less cards in your hand and a Character with a cost of 8 or
 *  more, draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  blockWith,
  deck,
  hand,
  kind,
  LDR,
  mk,
  playFromHand,
  S,
  SH,
  times,
  LD,
  idle,
} from './helpers-st10-14-ind-g2.ts';

const N = 'ST14-006';
const play = (
  handN: number,
  mine: (string | { card: string; don?: number })[],
  leader: string | { card: string; don: number } = LDR.black,
) => {
  const g = mk(
    { leader, hand: [N, ...times(handN, S.c1)], characters: mine, deck: [S.c5, S.c4, S.c3] },
    {},
  );
  playFromHand(g, N);
  return g;
};

describe('ST14-006 Nami', () => {
  it('[On Play]: with an 8-cost Character and 6 cards left in hand it draws 1 (boundary)', () => {
    const g = play(6, [SH.c8]);
    expect(hand(g)).toHaveLength(7);
    expect(deck(g)).toEqual([S.c4, S.c3]);
  });

  it('with 7 cards left in hand it does not draw', () => {
    const g = play(7, [SH.c8]);
    expect(hand(g)).toHaveLength(7);
    expect(deck(g)).toHaveLength(3);
  });

  it('with an empty hand it draws', () => {
    const g = play(0, [SH.c8]);
    expect(hand(g)).toEqual([S.c5]);
  });

  it('without a Character of cost 8 or more it does not draw', () => {
    const g = play(2, [SH.c7]);
    expect(hand(g)).toHaveLength(2);
    expect(deck(g)).toHaveLength(3);
  });

  it('with no other Character (Nami is cost 3) it does not draw', () => {
    const g = play(2, []);
    expect(hand(g)).toHaveLength(2);
  });

  it("the Leader's +1 cost counts: a printed 7-cost Character is 8, so it draws", () => {
    const g = play(2, [SH.c7], { card: LDR.luffyB, don: 1 });
    expect(hand(g)).toHaveLength(3);
  });

  it('an opponent 8-cost Character does not count', () => {
    const g = mk({ leader: LDR.black, hand: [N], deck: [S.c5] }, { characters: [S.c8] });
    playFromHand(g, N);
    expect(hand(g)).toEqual([]);
  });

  it('[Blocker]: Nami can block and take the attack instead of the Leader', () => {
    const g = mk({ leader: LDR.black, characters: [N] }, { characters: [S.c6] }, 'p2');
    attack(g, at(g, 'p2', 'characters', S.c6), g.leader('p1'));
    blockWith(g, at(g, 'p1', 'characters', N));
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(kind(g)).toBe('main');
    void idle;
    void LD;
  });
});
