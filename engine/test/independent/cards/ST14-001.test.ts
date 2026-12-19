/**
 * ST14-001 Monkey.D.Luffy (Black Leader, 5000, 5 Life, {Straw Hat Crew}).
 * "[DON!! x1] All of your Characters gain +1 cost. If you have a Character with a cost of 8 or more,
 *  this Leader gains +1000 power."
 * Official Q&A: the +1 cost applies only to Characters on the field, not in hand or trash; the power
 * bonus goes away at once if no Character with cost 8 or more is left.
 */
import { describe, expect, it } from 'vitest';
import { at, costOf, LDR, mk, S, SH, VN } from './helpers-st10-14-ind-g2.ts';

const L = LDR.luffyB;
const lead = (don: number, chars: string[], extra: object = {}) =>
  mk({ leader: { card: L, don }, characters: chars, ...extra }, { characters: [S.c3] });

describe('ST14-001 Monkey.D.Luffy', () => {
  it('[DON!! x1]: every one of my Characters gains +1 cost', () => {
    const g = lead(1, [S.c2, S.c5, S.c1]);
    expect(costOf(g, at(g, 'p1', 'characters', S.c2))).toBe(3);
    expect(costOf(g, at(g, 'p1', 'characters', S.c5))).toBe(6);
    expect(costOf(g, at(g, 'p1', 'characters', S.c1))).toBe(2);
  });

  it('without a DON!! given to the Leader there is no +1 cost', () => {
    const g = lead(0, [S.c2, S.c5]);
    expect(costOf(g, at(g, 'p1', 'characters', S.c2))).toBe(2);
    expect(costOf(g, at(g, 'p1', 'characters', S.c5))).toBe(5);
  });

  it("the opponent's Characters do not gain cost", () => {
    const g = lead(1, [S.c2]);
    expect(costOf(g, at(g, 'p2', 'characters', S.c3))).toBe(3);
  });

  it('Q&A: Characters in my hand and trash are not changed', () => {
    const g = lead(1, [S.c2], { hand: [S.c4], trash: [S.c5] });
    expect(costOf(g, at(g, 'p1', 'hand', S.c4))).toBe(4);
    expect(costOf(g, at(g, 'p1', 'trash', S.c5))).toBe(5);
  });

  it('a Character with cost 8 gives the Leader +1000: 5000 + 1000 (DON!!) + 1000', () => {
    const g = lead(1, [SH.c8]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('the +1 cost can itself make an 8: a printed 7-cost Character becomes 8 and the Leader gains +1000', () => {
    const g = lead(1, [SH.c7]);
    expect(costOf(g, at(g, 'p1', 'characters', SH.c7))).toBe(8);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('a 6-cost Character (7 with the bonus) is not enough: the Leader has only the DON!! +1000', () => {
    const g = lead(1, [SH.c6]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it("Q&A: on the opponent's turn the Leader has 6000 with an 8-cost Character (no DON!! power) and 5000 once it is gone", () => {
    const g = mk(
      { leader: { card: L, don: 1 }, characters: [SH.c8] },
      { characters: [S.c3] },
      'p2',
    );
    expect(g.power(g.leader('p1'))).toBe(6000);
    const g2 = mk(
      { leader: { card: L, don: 1 }, characters: [S.c1] },
      { characters: [S.c3] },
      'p2',
    );
    expect(g2.power(g2.leader('p1'))).toBe(5000);
    void VN;
  });

  it('without DON!! given, an 8-cost Character gives nothing: Leader stays at 5000', () => {
    const g = lead(0, [SH.c8]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
