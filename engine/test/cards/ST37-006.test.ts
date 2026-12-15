/** ST37-006 Portgas.D.Ace. */
import { describe, expect, it } from 'vitest';
import { pick, PLAIN_BLUE, play, V } from './helpers.ts';
import { attacked, char, mine } from './helpers-st37.ts';

const ID = 'ST37-006';

describe('ST37-006 Portgas.D.Ace', () => {
  it("[On Play] -3000 power to up to 1 opponent's Character during this turn", () => {
    const g = mine({ leader: PLAIN_BLUE, hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    pick(g, [char(g, 'p2', V.c3)]);
    expect(g.power(char(g, 'p2', V.c3))).toBe(2000);
    g.act({ type: 'endTurn' });
    expect(g.power(char(g, 'p2', V.c3))).toBe(5000);
  });
  it('is a [Blocker]', () => {
    const g = attacked({ leader: PLAIN_BLUE, characters: [ID] });
    expect(g.isLegal({ type: 'block', blocker: char(g, 'p1', ID), player: 'p1' })).toBe(true);
  });
});
