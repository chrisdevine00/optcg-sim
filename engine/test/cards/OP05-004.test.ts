/** OP05-004 Emporio.Ivankov. */
import { describe, expect, it } from 'vitest';
import { dec, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP05-004';
const RA5 = 'OP05-012'; // {Revolutionary Army}, 5000
const RA6 = 'OP12-083'; // {Revolutionary Army}, 6000
const RA4 = 'EB05-041'; // {Revolutionary Army}, 4000

const start = (hand: string[], don = 2) =>
  mk({ hand, characters: [{ card: ID, don }], costArea: { active: 2, rested: 0 } });
const names = (g: ReturnType<typeof start>) => g.zone('p1', 'characters').map((c) => c.card);

describe('OP05-004 Emporio.Ivankov', () => {
  it('[Activate: Main] [Once Per Turn]: with 7000 power or more, plays a {Revolutionary Army} Character of 5000 or less from hand', () => {
    const g = start([RA5, RA6, V.c3]); // 5000 + 2 DON!! = 7000
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'hand', RA5))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', RA6))).toBe(false); // over 5000
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false); // wrong type
    pick(g, [g.find('p1', 'hand', RA5)]);
    expect(names(g)).toEqual([ID, RA5]);
  });

  it('boundary: under 7000 power (1 DON!! = 6000) nothing is played, and the use is spent', () => {
    const g = start([RA5], 1);
    const ivankov = g.find('p1', 'characters', ID);
    activate(g, ivankov, 'activate');
    expect(dec(g)?.kind).toBe('main');
    expect(names(g)).toEqual([ID]);
    expect(offeredAb(g, ivankov, 'activate')).toBe(false);
  });

  it('cannot play another [Emporio.Ivankov]', () => {
    const g = start([ID, RA4]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'hand', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', RA4))).toBe(true);
  });

  it('"up to 1": may play nothing', () => {
    const g = start([RA5]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    g.act({ type: 'done' });
    expect(names(g)).toEqual([ID]);
  });

  it('is Once Per Turn', () => {
    const g = start([RA5, RA4]);
    const ivankov = g.find('p1', 'characters', ID);
    activate(g, ivankov, 'activate');
    pick(g, [g.find('p1', 'hand', RA5)]);
    expect(offeredAb(g, ivankov, 'activate')).toBe(false);
  });
});
