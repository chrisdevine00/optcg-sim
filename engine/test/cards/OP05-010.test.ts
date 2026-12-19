/** OP05-010 Nico Robin. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, V } from './helpers.ts';
import { boost, canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP05-010';
const P1000 = 'OP13-007';
const P2000 = 'OP08-104';
const start = (opp: string[]) => {
  const g = mk({ hand: [ID] }, { characters: opp });
  play(g, ID);
  return g;
};
const left = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('OP05-010 Nico Robin', () => {
  it('[On Play]: K.O.s up to 1 opposing Character with 1000 power or less', () => {
    const g = start([P1000, P2000]);
    pick(g, [g.find('p2', 'characters', P1000)]);
    expect(left(g)).toEqual([P2000]);
  });

  it('boundary: a 2000 power Character is not offered', () => {
    const g = start([P1000, P2000]);
    expect(canPick(g, g.find('p2', 'characters', P1000))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', P2000))).toBe(false);
  });

  it('uses current power: a weakened 3000 Character (1000) is offered', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1] });
    boost(g, g.find('p2', 'characters', V.c1), -2000);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = start([P1000]);
    none(g);
    expect(left(g)).toEqual([P1000]);
  });

  it('with no qualifying Character nothing is K.O.d', () => {
    const g = start([V.c3]);
    expect(left(g)).toEqual([V.c3]);
  });
});
