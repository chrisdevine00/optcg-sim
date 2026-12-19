/** OP05-007 Sabo. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, V } from './helpers.ts';
import { boost, canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP05-007';
const P2000 = 'OP08-104';
const start = (opp: string[]) => {
  const g = mk({ hand: [ID] }, { characters: opp });
  play(g, ID);
  return g;
};
const left = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('OP05-007 Sabo', () => {
  it('[On Play]: K.O.s up to 2 opposing Characters with a total power of 4000 or less (2000 + 2000)', () => {
    const g = start([P2000, P2000, V.c3]);
    pick(g, [g.find('p2', 'characters', P2000, 0), g.find('p2', 'characters', P2000, 1)]);
    expect(left(g)).toEqual([V.c3]);
  });

  it('Q8: a single Character of exactly 4000 power may be K.O.d; 5000 is not offered', () => {
    const g = start([V.c2, V.c3]);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(left(g)).toEqual([V.c3]);
  });

  it('Q9: a -2000 power Character and a 6000 power Character together (4000) may both be K.O.d', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1, V.c1] });
    boost(g, g.find('p2', 'characters', V.c1, 0), -5000); // -2000
    boost(g, g.find('p2', 'characters', V.c1, 1), 3000); // 6000
    play(g, ID);
    g.act({ type: 'pick', choice: g.find('p2', 'characters', V.c1, 0) });
    expect(canPick(g, g.find('p2', 'characters', V.c1, 1))).toBe(true);
    g.act({ type: 'pick', choice: g.find('p2', 'characters', V.c1, 1) });
    expect(left(g)).toEqual([]);
  });

  it('the total bound holds: 3000 + 2000 = 5000 cannot both be chosen', () => {
    const g = start([V.c1, P2000]);
    g.act({ type: 'pick', choice: g.find('p2', 'characters', V.c1) });
    expect(canPick(g, g.find('p2', 'characters', P2000))).toBe(false);
  });

  it('"up to 2": may K.O. nothing', () => {
    const g = start([P2000]);
    none(g);
    expect(left(g)).toEqual([P2000]);
  });
});
