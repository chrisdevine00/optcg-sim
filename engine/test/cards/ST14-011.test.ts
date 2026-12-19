/** ST14-011 Heracles. */
import { describe, expect, it } from 'vitest';
import { pick } from './helpers.ts';
import { activate, canPick, mk, offeredAb, SHC, V } from './helpers-st1214g2.ts';

const ID = 'ST14-011';
const start = () => mk({ characters: [ID, SHC.c3, V.c3, 'OP02-107'] });

describe('ST14-011 Heracles', () => {
  it('[Activate: Main] rest this Character: a black {Straw Hat Crew} Character gains +2 cost', () => {
    const g = start();
    const h = g.find('p1', 'characters', ID);
    activate(g, h, 'activate');
    expect(g.card(h).rested).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', SHC.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', 'OP02-107'))).toBe(false);
    pick(g, [g.find('p1', 'characters', SHC.c3)]);
    expect(g.card(g.find('p1', 'characters', SHC.c3)).cost).toBe(5);
  });

  it('is not offered while Heracles is rested', () => {
    const g = mk({ characters: [{ card: ID, rested: true }, SHC.c3] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('"up to 1": the rest cost is paid even when nothing is chosen', () => {
    const g = start();
    const h = g.find('p1', 'characters', ID);
    activate(g, h, 'activate');
    g.act({ type: 'done' });
    expect(g.card(h).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', SHC.c3)).cost).toBe(3);
  });

  it('two Heracles stack: +4 cost on one Character', () => {
    const g = mk({ characters: [ID, ID, SHC.c3] });
    activate(g, g.find('p1', 'characters', ID, 0), 'activate');
    pick(g, [g.find('p1', 'characters', SHC.c3)]);
    activate(g, g.find('p1', 'characters', ID, 1), 'activate');
    pick(g, [g.find('p1', 'characters', SHC.c3)]);
    expect(g.card(g.find('p1', 'characters', SHC.c3)).cost).toBe(7);
  });
});
