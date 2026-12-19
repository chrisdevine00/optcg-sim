/** EB01-014 Sanji. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { mk } from './helpers-eb01g1.ts';

const ID = 'EB01-014';
const BASE = 5000;

describe('EB01-014 Sanji', () => {
  const start = (don: number, rested: number, active = 0, turn?: object) =>
    mk({ characters: [{ card: ID, don }], costArea: { active, rested } }, {}, turn);
  const sanji = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

  it('[DON!! x1][Your Turn]: +1000 for every 3 rested DON!! (6 rested, 1 given: +2000 and +1000 from the given DON!!)', () => {
    const g = start(1, 6, 0);
    expect(g.power(sanji(g))).toBe(BASE + 1000 + 2000);
  });

  it('steps by 3: 5 rested is +1000, 3 rested is +1000, 2 rested is +0', () => {
    const c = start(1, 5);
    expect(c.power(sanji(c))).toBe(BASE + 1000 + 1000);
    const a = start(1, 3);
    expect(a.power(sanji(a))).toBe(BASE + 1000 + 1000);
    const b = start(1, 2);
    expect(b.power(sanji(b))).toBe(BASE + 1000);
  });

  it('only rested DON!! count: active DON!! do not (and the given DON!! are not rested ones)', () => {
    const g = start(1, 3, 3);
    expect(g.power(sanji(g))).toBe(BASE + 1000 + 1000);
    const h = start(1, 0, 6);
    expect(h.power(sanji(h))).toBe(BASE + 1000);
  });

  it('must not apply without a DON!! given (the [DON!! x1] condition)', () => {
    const g = mk({ characters: [ID], costArea: { active: 0, rested: 9 } });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(BASE);
  });

  it('must not apply on the opponent turn ([Your Turn])', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 0, rested: 6 } },
      { characters: [V.c1] },
      { turn: 4, activePlayer: 'p2' },
    );
    expect(g.power(g.find('p1', 'characters', ID))).toBe(BASE);
  });
});
