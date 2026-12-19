/** ST13-008 Sabo (Character, cost 5). */
import { describe, expect, it } from 'vitest';
import {
  accept,
  canPick,
  dec,
  decline,
  mk,
  option,
  pick,
  play,
  trash,
  V,
} from './helpers-a09g4.ts';

const ID = 'ST13-008';
const start = (life: string[], opp: string[] = [V.c5, V.c6]) =>
  mk({ hand: [ID], life, costArea: { active: 5, rested: 0 } }, { characters: opp });

describe('ST13-008 Sabo [On Play]', () => {
  it('trash the bottom Life card: K.O. up to 1 opponent Character with a cost of 5 or less', () => {
    const g = start([V.c1, V.c2]);
    play(g, ID);
    accept(g);
    option(g, 'bottom');
    expect(trash(g, 'p1')).toEqual([V.c2]);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(trash(g, 'p2')).toEqual([V.c5]);
  });

  it('the top card may be chosen; the trashed card is not damage (no [Trigger] decision)', () => {
    const g = start([V.c1, V.c2]);
    play(g, ID);
    accept(g);
    option(g, 'top');
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(dec(g)?.kind).toBe('choose');
  });

  it('with 1 Life card no end is asked', () => {
    const g = start([V.c1]);
    play(g, ID);
    accept(g);
    expect(g.life('p1')).toBe(0);
    expect(dec(g)?.kind).toBe('choose');
  });

  it('declining the cost does nothing', () => {
    const g = start([V.c1, V.c2]);
    play(g, ID);
    decline(g);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('with 0 Life the cost cannot be paid: nothing is asked', () => {
    const g = start([]);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
