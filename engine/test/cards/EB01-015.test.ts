/** EB01-015 Scratchmen Apoo. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play, V } from './helpers.ts';
import { mk, offeredPicks } from './helpers-eb01g1.ts';

const ID = 'EB01-015';

describe('EB01-015 Scratchmen Apoo', () => {
  it('[On Play]: rests up to 1 opponent Character with a cost of 2 or less', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c2, V.c3] });
    play(g, ID);
    expect(offeredPicks(g)).toEqual([g.find('p2', 'characters', V.c2)]);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });

  it('boundary: a cost 3 Character is not a target', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });

  it('"up to 1": may rest nothing', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1] });
    play(g, ID);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
  });

  it('opponent Characters only: the Leader and my own Characters are not offered', () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c1] });
    play(g, ID);
    expect(offeredPicks(g)).toEqual([g.find('p2', 'characters', V.c1)]);
  });
});
