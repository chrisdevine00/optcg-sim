/** OP02-011 Vista. */
import { describe, expect, it } from 'vitest';
import { ids } from './helpers-op14g4.ts';
import { dec, none, pick, play, V } from './helpers.ts';
import { mk } from './helpers-op14g1.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'OP02-011';
const start = () => mk({ hand: [ID] }, { characters: [V.c1, V.c2, { card: V.c3, rested: true }] });

describe('OP02-011 Vista', () => {
  it("[On Play]: K.O.s up to 1 of your opponent's Characters with 3000 power or less", () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2, V.c3]);
  });

  it('boundary: 3000 is a candidate, 4000 and 5000 (even rested) are not', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('only opposing Characters: your own are not candidates', () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c1] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('does nothing before it is played', () => {
    const g = start();
    expect(dec(g)?.kind).toBe('main');
  });
});
