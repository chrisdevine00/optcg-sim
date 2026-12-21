/**
 * P-107 Gol.D.Roger (Purple Character, cost 8, 10000, {Roger Pirates}/{King of the Pirates}).
 * "[On Play] If either you or your opponent has 10 DON!! cards on the field, your Leader gains
 * +2000 power until the end of your opponent's next End Phase."
 */
import { describe, expect, it } from 'vitest';
import { at, endTurn, playFromHand, pos, VN } from './helpers-prest-ind-g1.ts';

const R = 'P-107';

function game(mine: number, theirs: number, given = 0) {
  const g = pos(
    {
      hand: [R],
      characters: given ? [{ card: VN.c1, don: given }] : [],
      costArea: { active: mine, rested: 0 },
    },
    { costArea: { active: theirs, rested: 0 } },
  );
  playFromHand(g, R);
  return g;
}

const leaderPower = (g: ReturnType<typeof pos>) => g.power(g.leader('p1'));

describe('P-107 Gol.D.Roger', () => {
  it('I have 10 DON!! on the field: my Leader gains +2000', () => {
    expect(leaderPower(game(10, 0))).toBe(7000);
  });

  it('only the opponent has 10 DON!! on the field: still +2000', () => {
    expect(leaderPower(game(9, 10))).toBe(7000);
  });

  it('both have 10: +2000, not +4000', () => {
    expect(leaderPower(game(10, 10))).toBe(7000);
  });

  it('neither has 10 (9 and 9): no bonus', () => {
    expect(leaderPower(game(9, 9))).toBe(5000);
  });

  it('DON!! given to a Character count as on the field: 8 in the cost area + 2 given = 10', () => {
    const g = game(8, 0, 2);
    expect(leaderPower(g)).toBe(7000);
  });

  it('the Leader gets the bonus, not Roger himself', () => {
    const g = game(10, 0);
    expect(g.power(at(g, 'p1', 'characters', R))).toBe(10000);
  });

  it("the bonus is still there during the opponent's turn", () => {
    const g = game(10, 0);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(leaderPower(g)).toBe(7000);
  });

  it("the bonus ends at the end of the opponent's next End Phase (back to 5000 on my next turn)", () => {
    const g = game(10, 0);
    endTurn(g);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(leaderPower(g)).toBe(5000);
  });
});
