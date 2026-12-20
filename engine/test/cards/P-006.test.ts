/** P-006 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { dn, mk } from './helpers-st0109g4.ts';

const ID = 'P-006';
const start = (don: number, extra: Parameters<typeof mk>[2] = {}) =>
  mk({ characters: [{ card: ID, don }], costArea: dn(5) }, {}, extra);
const power = (g: ReturnType<typeof start>) => g.power(g.find('p1', 'characters', ID));

describe('P-006 Monkey.D.Luffy', () => {
  it('[DON!! x2][Your Turn]: +2000 power with 2 DON!! given (3000 + 2000 DON!! + 2000)', () => {
    expect(power(start(2))).toBe(3000 + 2000 + 2000);
  });

  it('3 DON!! given still gets only the one +2000', () => {
    expect(power(start(3))).toBe(3000 + 3000 + 2000);
  });

  it('with 1 DON!! given there is no bonus', () => {
    expect(power(start(1))).toBe(3000 + 1000);
  });

  it("on the opponent's turn there is no bonus", () => {
    const g = mk(
      { characters: [{ card: ID, don: 2 }], costArea: dn(5) },
      {},
      { turn: 4, activePlayer: 'p2' },
    );
    expect(g.power(g.find('p1', 'characters', ID))).toBe(3000);
  });
});
