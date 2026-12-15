/** P-135 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { pick, PLAIN_BLUE, play, V } from './helpers.ts';
import { attacked, char, mine, offered } from './helpers-st37.ts';

const ID = 'P-135';

describe('P-135 Monkey.D.Luffy', () => {
  it('is a [Blocker]', () => {
    const g = attacked({ leader: PLAIN_BLUE, characters: [ID] });
    expect(g.isLegal({ type: 'block', blocker: char(g, 'p1', ID), player: 'p1' })).toBe(true);
  });
  it("[On Play] rests up to 1 opponent's Character with a cost of 5 or less", () => {
    const g = mine({ leader: PLAIN_BLUE, hand: [ID] }, { characters: [V.c5, V.c6] });
    play(g, ID);
    expect(offered(g)).toEqual([V.c5]);
    pick(g, [char(g, 'p2', V.c5)]);
    expect(g.card(char(g, 'p2', V.c5)).rested).toBe(true);
  });
});
