/** P-034 Sanji. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { mk, OPP, V } from './helpers-st0109g7.ts';

const ID = 'P-034';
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

describe('P-034 Sanji', () => {
  it('[DON!! x1] [Your Turn] with 2 or less Life: +2000 power', () => {
    expect(power(board(1, 2))).toBe(7000); // 4000 + 1000 given DON!! + 2000
    expect(power(board(1, 1))).toBe(7000);
    expect(power(board(1, 0))).toBe(7000);
  });

  it('with 3 or more Life: no bonus', () => {
    expect(power(board(1, 3))).toBe(5000); // 4000 + 1000 for the DON!! given
  });

  it('without a DON!! given: no bonus', () => {
    expect(power(board(0, 2))).toBe(4000);
  });

  it("only on your turn: on the opponent's turn no bonus", () => {
    expect(power(board(1, 2, true))).toBe(4000);
  });

  it('follows the Life count live: losing a Life card turns the bonus on', () => {
    const g = board(1, 3);
    expect(power(g)).toBe(5000);
    g.state = applyOp(g.state, { op: 'lifeToHand', player: 'p1', n: 1 }).state;
    expect(power(g)).toBe(7000);
  });
});
