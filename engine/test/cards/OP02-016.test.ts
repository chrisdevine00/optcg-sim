/** OP02-016 Magura. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, V } from './helpers.ts';
import { mk } from './helpers-op14g1.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'OP02-016';
const KAROO = 'ST01-003'; // Red, cost 1
const SAI = 'OP01-012'; // Red, cost 2
const start = () => mk({ hand: [ID], characters: [KAROO, SAI, V.c1] });

describe('OP02-016 Magura', () => {
  it('[On Play]: a red cost-1 Character gains +3000 power during this turn', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'characters', KAROO)]);
    expect(g.power(g.find('p1', 'characters', KAROO))).toBe(6000);
  });

  it('Magura herself (red, cost 1) is a candidate; cost 2 and non-red are not', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', SAI))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
  });

  it('she may buff herself', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'characters', ID)]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });

  it('"up to 1": may give nothing', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.power(g.find('p1', 'characters', KAROO))).toBe(3000);
  });

  it('only your own Characters are candidates', () => {
    const g = mk({ hand: [ID] }, { characters: [KAROO] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', KAROO))).toBe(false);
  });
});
