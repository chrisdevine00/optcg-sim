/** P-098 Buggy. */
import { describe, expect, it } from 'vitest';
import { play, times, V } from './helpers.ts';
import { C10, mk } from './helpers-prestg2.ts';

const ID = 'P-098';
const FIVES = ['OP15-016', 'OP15-030', 'OP03-085', 'ST09-013']; // vanilla cost 5

describe('P-098 Buggy', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Play]: with fewer than 5 Characters of cost 5 or more (Buggy himself counts), goes to the deck bottom', () => {
    const g = mk({ hand: [ID], characters: FIVES.slice(0, 3) });
    play(g, ID); // 3 fives + Buggy = 4
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual(FIVES.slice(0, 3));
    expect(g.zone('p1', 'deck').at(-1)?.card).toBe(ID);
  });

  it('[On Play]: with 5 Characters of cost 5 or more (Buggy included) he stays', () => {
    const g = mk({ hand: [ID], characters: FIVES });
    play(g, ID); // 4 fives + Buggy = 5
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(ID);
  });

  it("Characters with a cost under 5 and the opponent's Characters do not count", () => {
    const g = mk(
      { hand: [ID], characters: [...FIVES.slice(0, 2), V.c4, V.c4] },
      { characters: times(3, C10) },
    );
    play(g, ID);
    expect(g.zone('p1', 'characters').map((c) => c.card)).not.toContain(ID);
  });
});
