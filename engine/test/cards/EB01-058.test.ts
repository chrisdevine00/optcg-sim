/** EB01-058 Mont Blanc Cricket. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { applyOp } from '../../src/testing.ts';
import { mk, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-058';
const board = (don: number, life: number, who: 'p1' | 'p2' = 'p1') =>
  mk(
    {
      leader: RED_LEADER,
      costArea: { active: 3, rested: 0 },
      characters: [{ card: ID, don }],
      life: Array.from({ length: life }, () => V.c1),
    },
    {},
    who === 'p1' ? {} : { turn: 4, activePlayer: 'p2' },
  );
const power = (g: ReturnType<typeof board>) => g.power(g.find('p1', 'characters', ID));

describe('EB01-058 Mont Blanc Cricket', () => {
  it('[DON!! x1] [Your Turn] with 2 or less Life: +2000 power', () => {
    expect(power(board(1, 2))).toBe(6000); // 3000 + 1000 given DON!! + 2000
    expect(power(board(1, 1))).toBe(6000);
    expect(power(board(1, 0))).toBe(6000);
  });

  it('with 3 or more Life: no bonus', () => {
    expect(power(board(1, 3))).toBe(4000); // 3000 + 1000 for the DON!! given
  });

  it('without a DON!! given: no bonus', () => {
    expect(power(board(0, 2))).toBe(3000);
  });

  it("only on your turn: on the opponent's turn no bonus", () => {
    expect(power(board(1, 2, 'p2'))).toBe(3000 + 0); // the given DON!! counts on your turn only
  });

  it('follows the Life count live: losing a Life card turns the bonus on', () => {
    const g = board(1, 3);
    expect(power(g)).toBe(4000);
    g.state = applyOp(g.state, { op: 'lifeToHand', player: 'p1', n: 1 }).state;
    expect(power(g)).toBe(6000);
  });
});
