/** P-152 Edward.Newgate. */
import { describe, expect, it } from 'vitest';
import { pick, PLAIN_BLUE, play, V } from './helpers.ts';
import { char, field, mine, offered } from './helpers-st37.ts';

const ID = 'P-152';

describe('P-152 Edward.Newgate', () => {
  it('[On Play] +2000 power to your Leader and all your Characters this turn, then K.O.s up to 1 with 3000 power or less', () => {
    const g = mine(
      { leader: PLAIN_BLUE, hand: [ID], characters: [V.c1] },
      { characters: [V.c1, V.c2] },
    );
    play(g, ID);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(g.power(char(g, 'p1', ID))).toBe(14000);
    expect(g.power(char(g, 'p1', V.c1))).toBe(5000);
    expect(g.power(char(g, 'p2', V.c1))).toBe(3000);
    expect(offered(g)).toEqual([V.c1]);
    pick(g, [char(g, 'p2', V.c1)]);
    expect(field(g, 'p2')).toEqual([V.c2]);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(char(g, 'p1', ID))).toBe(12000);
  });
});
