/** OP02-015 Makino. */
import { describe, expect, it } from 'vitest';
import { none, pick, V } from './helpers.ts';
import { mk } from './helpers-op14g1.ts';
import { activate, canPick, offeredAb } from './helpers-w3s.ts';

const ID = 'OP02-015';
const KAROO = 'ST01-003'; // Red, cost 1
const SAI = 'OP01-012'; // Red, cost 2
const start = (rested = false) => mk({ characters: [{ card: ID, rested }, KAROO, SAI, V.c1] });

describe('OP02-015 Makino', () => {
  it('[Activate: Main] rest this Character: a red cost-1 Character gains +3000 power', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'main');
    pick(g, [g.find('p1', 'characters', KAROO)]);
    expect(g.power(g.find('p1', 'characters', KAROO))).toBe(6000);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('only red Characters with a cost of 1 (Makino herself qualifies)', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'main');
    expect(canPick(g, g.find('p1', 'characters', KAROO))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', SAI))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
  });

  it('"up to 1": may give nothing', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'main');
    none(g);
    expect(g.power(g.find('p1', 'characters', KAROO))).toBe(3000);
  });

  it('must not be offered when already rested', () => {
    const g = start(true);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'main')).toBe(false);
  });

  it('the +3000 ends with the turn', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'main');
    pick(g, [g.find('p1', 'characters', KAROO)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', KAROO))).toBe(3000);
  });
});
