/**
 * ST14-003 Sanji (Black Character, cost 5, 6000, no Counter, {Straw Hat Crew}).
 * "[On Play] If you have a Character with a cost of 6 or more, K.O. up to 1 of your opponent's
 *  Characters with a cost of 5 or less."
 * Official Q&A: if Sanji himself has cost 6 or more (5 +1 from ST14-001) the effect works, even with
 * no other Character on the field.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  chars,
  chooseNone,
  closeEmpty,
  kind,
  LDR,
  mk,
  offeredCards,
  pick,
  playFromHand,
  S,
  SH,
  trash,
  idle,
} from './helpers-st10-14-ind-g2.ts';

const SJ = 'ST14-003';
const play = (
  mine: string[],
  opp: string[],
  leader: string | { card: string; don: number } = LDR.black,
) => {
  const g = mk({ leader, hand: [SJ], characters: mine }, { characters: opp });
  playFromHand(g, SJ);
  return g;
};

describe('ST14-003 Sanji', () => {
  it('with a 6-cost Character: K.O.s an opponent Character with cost 5 or less', () => {
    const g = play([SH.c6], [S.c5, S.c6]);
    expect(offeredCards(g)).toEqual([S.c5]);
    pick(g, at(g, 'p2', 'characters', S.c5));
    expect(chars(g, 'p2')).toEqual([S.c6]);
    expect(trash(g, 'p2')).toEqual([S.c5]);
  });

  it('cost 5 is the boundary: a cost-6 Character is not offered', () => {
    const g = play([SH.c6], [S.c6, S.c5, S.c1]);
    expect(offeredCards(g)).toEqual([S.c1, S.c5].sort());
  });

  it("a 5-cost Character is not enough (Sanji himself is 5): nothing is K.O.'d", () => {
    const g = play([SH.c5], [S.c2]);
    closeEmpty(g);
    expect(chars(g, 'p2')).toEqual([S.c2]);
    expect(idle(g)).toBe(true);
  });

  it('with no other Character the effect does nothing', () => {
    const g = play([], [S.c2]);
    closeEmpty(g);
    expect(chars(g, 'p2')).toEqual([S.c2]);
  });

  it('Q&A: with ST14-001 (+1 cost) Sanji himself is a 6-cost Character, so it works with an empty field', () => {
    const g = play([], [S.c5], { card: LDR.luffyB, don: 1 });
    expect(kind(g)).toBe('choose');
    pick(g, at(g, 'p2', 'characters', S.c5));
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('"up to 1": may choose nothing', () => {
    const g = play([SH.c6], [S.c2]);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([S.c2]);
  });

  it('K.O.s only one Character', () => {
    const g = play([SH.c6], [S.c2, S.c3]);
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(chars(g, 'p2')).toEqual([S.c3]);
  });

  it('an opponent 6-cost Character does not count as mine', () => {
    const g = play([], [S.c6, S.c2]);
    closeEmpty(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });
});
