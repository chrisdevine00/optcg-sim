/** OP05-025 Gladius. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb, rested } from './helpers-a09g1.ts';

const ID = 'OP05-025';
const start = (self: unknown = ID) =>
  mk({ characters: [self as string] }, { characters: [V.c3, V.c4] });

describe('OP05-025 Gladius', () => {
  it('[Activate: Main]: rest this Character; rests up to 1 opposing Character with a cost of 3 or less', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('"up to 1": Gladius stays rested (the cost is paid) when nothing is chosen', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('a rested Gladius cannot pay the cost', () => {
    const g = start(rested(ID));
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('can be used again only after Gladius is set active (no Once Per Turn on the text)', () => {
    const g = start();
    const gladius = g.find('p1', 'characters', ID);
    activate(g, gladius, 'activate');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(dec(g)?.kind).toBe('main');
    expect(offeredAb(g, gladius, 'activate')).toBe(false);
  });
});
