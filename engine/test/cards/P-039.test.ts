/** P-039 Bellamy. */
import { describe, expect, it } from 'vitest';
import { mk, OPP, V } from './helpers-st0109g7.ts';

const ID = 'P-039';
const board = (don: number, life: number, opp = false) =>
  mk(
    {
      costArea: { active: 3, rested: 0 },
      characters: [{ card: ID, don }],
      life: Array.from({ length: life }, () => V.c1),
    },
    {},
    opp ? OPP : {},
  );
const power = (g: ReturnType<typeof board>) => g.power(g.find('p1', 'characters', ID));

describe('P-039 Bellamy', () => {
  it('is printed [Banish]', () => {
    const g = board(0, 3);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Banish');
  });

  it('[DON!! x2] with 0 Life cards: +2000 power', () => {
    expect(power(board(2, 0))).toBe(10000); // 6000 + 2000 given DON!! + 2000
  });

  it('with 1 or more Life cards there is no bonus', () => {
    expect(power(board(2, 1))).toBe(8000); // 6000 + 2000 for the DON!!
  });

  it('with only 1 DON!! given there is no bonus', () => {
    expect(power(board(1, 0))).toBe(7000);
  });

  it("works on the opponent's turn too (no turn restriction)", () => {
    expect(power(board(2, 0, true))).toBe(8000); // given DON!! counts on your turn only
    expect(power(board(2, 1, true))).toBe(6000);
  });
});
