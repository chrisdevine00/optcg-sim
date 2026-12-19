/** OP08-010 Hiking Bear. */
import { describe, expect, it } from 'vitest';
import { none, pick, V } from './helpers.ts';
import { activate, ANIMAL, canPick, DRUM3, mk, offeredAb } from './helpers-op08g1.ts';

const ID = 'OP08-010';
const AB = 'boost';
const start = (don = 1) =>
  mk({
    characters: [{ card: ID, don }, ANIMAL.c3, ANIMAL.c4, DRUM3, V.c3],
    costArea: { active: 9, rested: 0 },
  });

describe('OP08-010 Hiking Bear', () => {
  it('[DON!! x1] [Activate: Main]: another {Animal} Character gains +1000 power during this turn', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    const t = g.find('p1', 'characters', ANIMAL.c3);
    pick(g, [t]);
    expect(g.power(t)).toBe(6000);
    g.act({ type: 'endTurn' });
    expect(g.power(t)).toBe(5000);
  });

  it('other than this Character, and only {Animal}: Hiking Bear himself, a {Drum Kingdom} only and a plain Character are not candidates', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', DRUM3))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
  });

  it('"up to 1": may be declined, and the use is spent', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(g.power(g.find('p1', 'characters', ANIMAL.c3))).toBe(5000);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('is not offered without a DON!! card given', () => {
    const g = start(0);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
