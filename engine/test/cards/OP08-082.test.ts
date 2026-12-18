/** OP08-082 Sasaki. */
import { describe, expect, it } from 'vitest';
import { dec, don, none, pick, V } from './helpers.ts';
import { activate, offeredAb } from './helpers-w3s.ts';
import { mk } from './helpers-op08g3.ts';

const ID = 'OP08-082';
const start = (p1: object = {}) =>
  mk({ characters: [ID], costArea: { active: 3, rested: 0 }, ...p1 }, { characters: [V.c3, V.c1] });
const cost = (g: ReturnType<typeof start>, c: string) => g.card(g.find('p2', 'characters', c)).cost;

describe('OP08-082 Sasaki', () => {
  it('[Activate: Main] rest 1 DON!! and this Character: gives up to 1 opponent Character −2 cost during this turn', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(cost(g, V.c3)).toBe(1);
    expect(cost(g, V.c1)).toBe(1);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
    expect(dec(g)?.kind).toBe('main');
  });

  it('the cost cannot go below 0', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(cost(g, V.c1)).toBe(0);
  });

  it('"up to 1": may give it to nobody (the cost is still paid)', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    expect(cost(g, V.c3)).toBe(3);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(don(g, 'p1').rested).toBe(1);
  });

  it('only 1 Character gets the −2', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(cost(g, V.c1)).toBe(1);
  });

  it('is not offered without an active DON!! to rest, or when Sasaki is already rested', () => {
    const noDon = start({ costArea: { active: 0, rested: 3 } });
    expect(offeredAb(noDon, noDon.find('p1', 'characters', ID), 'activate')).toBe(false);
    const rested = start({ characters: [{ card: ID, rested: true }] });
    expect(offeredAb(rested, rested.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
