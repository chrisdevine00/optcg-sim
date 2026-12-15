/** ST37-008 Roronoa Zoro. */
import { describe, expect, it } from 'vitest';
import { PLAIN_BLUE } from './helpers.ts';
import { char, mine } from './helpers-st37.ts';

const ID = 'ST37-008';

describe('ST37-008 Roronoa Zoro', () => {
  it('[DON!! x1] gains +1000 power with a DON!! given, and not without', () => {
    const g = mine({
      leader: PLAIN_BLUE,
      characters: [{ card: ID, don: 1 }, ID],
      costArea: { active: 1, rested: 0 },
    });
    expect(g.power(g.find('p1', 'characters', ID, 0))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', ID, 1))).toBe(4000);
  });
  it('the bonus is one time, not per DON!!', () => {
    const g = mine({
      leader: PLAIN_BLUE,
      characters: [{ card: ID, don: 3 }],
      costArea: { active: 1, rested: 0 },
    });
    expect(g.power(char(g, 'p1', ID))).toBe(8000);
  });
});
