/** ST08-004 Koby. */
import { describe, expect, it } from 'vitest';
import { canPick, canUse, ids, mk, none, pick, use, V } from './helpers-st0109g5.ts';

const ID = 'ST08-004';
const AB = 'activate';
const start = (p1: object = {}) =>
  mk({ characters: [ID], ...p1 }, { characters: [V.c1, V.c2, V.c3] });

describe('ST08-004 Koby', () => {
  it('[Activate: Main] rest this Character: K.O. up to 1 opponent Character with a cost of 2 or less', () => {
    const g = start();
    use(g, g.find('p1', 'characters', ID), AB);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c1, V.c3]);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c2]);
  });

  it('a cost 3 Character is not a candidate', () => {
    const g = start();
    use(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
  });

  it('"up to 1": may K.O. nothing, and Koby is still rested', () => {
    const g = start();
    use(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('a rested Koby cannot activate', () => {
    const g = start({ characters: [{ card: ID, rested: true }] });
    expect(canUse(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
