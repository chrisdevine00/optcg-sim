/** ST38-009 Mr.1(Daz.Bonez). */
import { describe, expect, it } from 'vitest';
import { BLUE, PLAIN_BLUE, play, times } from './helpers.ts';
import { canAttack, char, mine } from './helpers-st37.ts';

const ID = 'ST38-009';

describe('ST38-009 Mr.1(Daz.Bonez)', () => {
  it('has [Rush] with 10 cards in the trash, not with 9', () => {
    for (const [n, rush] of [
      [10, true],
      [9, false],
    ] as const) {
      const g = mine({ leader: PLAIN_BLUE, hand: [ID], trash: times(n, BLUE) });
      play(g, ID);
      expect(canAttack(g, char(g, 'p1', ID), g.leader('p2'))).toBe(rush);
    }
  });
});
