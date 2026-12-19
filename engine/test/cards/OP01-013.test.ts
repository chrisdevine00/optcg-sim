/** OP01-013 Sanji. */
import { describe, expect, it } from 'vitest';
import { dec, don, giveMostEach, hand, V } from './helpers.ts';
import { activate, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP01-013';
const AB = 'activate';
const start = (life: string[] = [V.c1, V.c1, V.c1], rested = 3) =>
  mk({ characters: [ID], life, costArea: { active: 7, rested } });

describe('OP01-013 Sanji', () => {
  it('[Activate: Main]: add 1 Life card to your hand; +2000 power, then give this Character up to 2 rested DON!!', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(g.zone('p1', 'life')).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    giveMostEach(g);
    const sanji = g.find('p1', 'characters', ID);
    expect(don(g, 'p1').given).toBe(2);
    expect(g.power(sanji)).toBe(3000 + 2000 + 2000);
  });

  it('is Once Per Turn', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    giveMostEach(g);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('gives only as many as are rested ("up to 2" with 1 rested)', () => {
    const g = start([V.c1, V.c1], 1);
    activate(g, g.find('p1', 'characters', ID), AB);
    giveMostEach(g);
    expect(don(g, 'p1').given).toBe(1);
  });

  it('with no rested DON!! the +2000 still applies and none are given', () => {
    const g = start([V.c1, V.c1], 0);
    activate(g, g.find('p1', 'characters', ID), AB);
    if (dec(g)?.kind === 'choose') giveMostEach(g);
    expect(don(g, 'p1').given).toBe(0);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });

  it('with no Life card the cost cannot be paid: not offered', () => {
    const g = start([]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
