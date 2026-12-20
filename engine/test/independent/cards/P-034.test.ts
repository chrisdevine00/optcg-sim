/**
 * P-034 Sanji (Yellow Character, cost 3, 4000, Counter +1000, Strike, {The Vinsmoke Family}).
 * "[DON!! x1][Your Turn] If you have 2 or less Life cards, this Character gains +2000 power."
 * (Each DON!! given also adds +1000 on its owner's turn.)
 */
import { describe, expect, it } from 'vitest';
import { at, pos, VN } from './helpers-st0109-ind-g7.ts';

const S = 'P-034';

function board(don: number, life: number, who: 'p1' | 'p2' = 'p1', oppLife = 3) {
  const lifeCards = Array.from({ length: life }, () => VN.mohji);
  const opp = { life: Array.from({ length: oppLife }, () => VN.mohji) };
  const mine = {
    characters: [{ card: S, don }],
    costArea: { active: 10 - don, rested: 0 },
    life: lifeCards,
  };
  return pos(mine, opp, who);
}

const power = (g: ReturnType<typeof pos>) => g.power(at(g, 'p1', 'characters', S));

describe('P-034 Sanji', () => {
  it('1 DON!! and 2 Life: 4000 + 1000 (DON!!) + 2000 = 7000', () => {
    expect(power(board(1, 2))).toBe(7000);
  });

  it('1 Life (2 or less includes fewer): +2000 applies', () => {
    expect(power(board(1, 1))).toBe(7000);
  });

  it('0 Life: +2000 applies', () => {
    expect(power(board(1, 0))).toBe(7000);
  });

  it('3 Life: the +2000 does not apply (4000 + 1000 = 5000)', () => {
    expect(power(board(1, 3))).toBe(5000);
  });

  it('no DON!! given: no bonus even with 2 Life (stays 4000)', () => {
    expect(power(board(0, 2))).toBe(4000);
  });

  it('2 DON!! given and 2 Life: 4000 + 2000 (DON!!) + 2000 = 8000', () => {
    expect(power(board(2, 2))).toBe(8000);
  });

  it("the opponent's Life count is irrelevant (own 3 Life, opponent 1 Life: no bonus)", () => {
    expect(power(board(1, 3, 'p1', 1))).toBe(5000);
  });

  it("only on your own turn: on the opponent's turn it is plain 4000 at 2 Life", () => {
    expect(power(board(1, 2, 'p2'))).toBe(4000);
  });
});
