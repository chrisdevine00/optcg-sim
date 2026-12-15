/** ST38-006 Miss.Valentine(Mikita). */
import { describe, expect, it } from 'vitest';
import { hand, PLAIN_PURPLE } from './helpers.ts';
import { BW_LEADER, koByBattle } from './helpers-st37.ts';

const ID = 'ST38-006';

describe('ST38-006 Miss.Valentine(Mikita)', () => {
  it('[On K.O.] draws 2 with a Baroque Works Leader', () => {
    const g = koByBattle({ leader: BW_LEADER }, ID);
    expect(hand(g, 'p1')).toHaveLength(2);
  });
  it('draws nothing with another Leader', () => {
    const g = koByBattle({ leader: PLAIN_PURPLE }, ID);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
