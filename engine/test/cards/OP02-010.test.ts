/** OP02-010 Dogura. */
import { describe, expect, it } from 'vitest';
import { ids } from './helpers-op14g4.ts';
import { dec, hand, none, pick, V } from './helpers.ts';
import { mk } from './helpers-op14g1.ts';
import { activate, canPick, offeredAb } from './helpers-w3s.ts';

const ID = 'OP02-010';
const KAROO = 'ST01-003'; // Red, cost 1, vanilla
const SAI = 'OP01-012'; // Red, cost 2, vanilla
const start = (h: string[] = [KAROO, SAI, V.c1, ID], rested = false) =>
  mk({ characters: [{ card: ID, rested }], hand: h });

describe('OP02-010 Dogura', () => {
  it('[Activate: Main] rest this Character: plays a red cost-1 Character from hand', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'main');
    pick(g, [g.find('p1', 'hand', KAROO)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID, KAROO]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('only red, cost 1, and not another [Dogura]', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'main');
    expect(canPick(g, g.find('p1', 'hand', KAROO))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', SAI))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', ID))).toBe(false);
  });

  it('"up to 1": may play nothing (Dogura stays rested)', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'main');
    none(g);
    expect(hand(g, 'p1')).toHaveLength(4);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('must not be offered when Dogura is already rested', () => {
    const g = start([KAROO], true);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'main')).toBe(false);
  });

  it('with no legal card in hand the prompt is still asked (public facts only) and may be left empty', () => {
    const g = start([V.c1]);
    activate(g, g.find('p1', 'characters', ID), 'main');
    expect(dec(g)?.kind).toBe('choose');
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });
});
