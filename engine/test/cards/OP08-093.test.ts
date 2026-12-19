/** OP08-093 X.Drake. */
import { describe, expect, it } from 'vitest';
import { costOf, mk } from './helpers-op08g4.ts';

const ID = 'OP08-093';
const cost = (don: number) => {
  const g = mk({ characters: [{ card: ID, don }], costArea: { active: 5, rested: 0 } });
  return costOf(g, g.find('p1', 'characters', ID));
};

describe('OP08-093 X.Drake', () => {
  it('[DON!! x1]: with a DON!! card given, gains +2 cost (4 to 6)', () => {
    expect(cost(1)).toBe(6);
  });

  it('with no DON!! given the cost is the printed 4', () => {
    expect(cost(0)).toBe(4);
  });

  it('more DON!! given does not stack the bonus', () => {
    expect(cost(3)).toBe(6);
  });

  it('only this Character: another Character is unchanged', () => {
    const g = mk({
      characters: [{ card: ID, don: 1 }, 'OP02-077'],
      costArea: { active: 5, rested: 0 },
    });
    expect(costOf(g, g.find('p1', 'characters', 'OP02-077'))).toBe(3);
  });
});
