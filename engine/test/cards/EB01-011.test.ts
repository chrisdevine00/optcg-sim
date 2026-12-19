/** EB01-011 Mini-Merry. */
import { describe, expect, it } from 'vitest';
import { hand, pick, V } from './helpers.ts';
import { activate, ids, mk, offeredAb } from './helpers-eb01g1.ts';

const ID = 'EB01-011';
const A = 'draw';
/** [Scratchmen Apoo] EB01-015: a Character with 1000 base power. */
const ONE = 'EB01-015';

describe('EB01-011 Mini-Merry', () => {
  const start = (chars: (string | { card: string; don?: number })[]) =>
    mk({ stage: ID, characters: chars, deck: [V.c2, V.c3], costArea: { active: 5, rested: 0 } });

  it('[Activate: Main]: rests itself, puts a 1000-base Character at the bottom of the deck, draws 1', () => {
    const g = start([ONE, V.c1]);
    activate(g, g.find('p1', 'stage', ID), A);
    // the lone candidate is taken without a question
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c1]);
    expect(ids(g, 'p1', 'deck')).toEqual([V.c3, ONE]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('QA-EB01 EB01-011: base power counts, so a 1000-base Character with DON!! given (current 2000) still qualifies', () => {
    const g = start([{ card: ONE, don: 1 }]);
    expect(g.power(g.find('p1', 'characters', ONE))).toBe(2000);
    activate(g, g.find('p1', 'stage', ID), A);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('must not be offered without a 1000-base Character', () => {
    const g = start([V.c1]);
    expect(offeredAb(g, g.find('p1', 'stage', ID), A)).toBe(false);
  });

  it('must not be offered while the Stage is rested', () => {
    const g = mk({ stage: { card: ID, rested: true }, characters: [ONE] });
    expect(offeredAb(g, g.find('p1', 'stage', ID), A)).toBe(false);
  });

  it('no Once Per Turn on the text: a second Mini-Merry-style use is gated only by the cost (rested Stage)', () => {
    const g = start([ONE, ONE]);
    activate(g, g.find('p1', 'stage', ID), A);
    pick(g, [g.find('p1', 'characters', ONE)]);
    expect(offeredAb(g, g.find('p1', 'stage', ID), A)).toBe(false);
  });
});
