/**
 * P-078 Adio (Green Character, cost 4, 5000, Counter +2000, {ODYSSEY}).
 * "If you have 2 or more rested "ODYSSEY" type Characters, this Character gains +1000 power."
 */
import { describe, expect, it } from 'vitest';
import { at, pos, SC2, VN } from './helpers-prest-ind-g1.ts';

const A = 'P-078';
const O = SC2.odyssey; // vanilla {ODYSSEY}
const rested = (card: string) => ({ card, rested: true });

const adioPower = (g: ReturnType<typeof pos>) => g.power(at(g, 'p1', 'characters', A));

describe('P-078 Adio', () => {
  it('no other ODYSSEY Character: base 5000', () => {
    const g = pos({ characters: [A] });
    expect(adioPower(g)).toBe(5000);
  });

  it('2 other rested ODYSSEY Characters (Adio active): +1000', () => {
    const g = pos({ characters: [A, rested(O), rested(O)] });
    expect(adioPower(g)).toBe(6000);
  });

  it('only 1 other rested ODYSSEY Character (Adio active): no bonus', () => {
    const g = pos({ characters: [A, rested(O)] });
    expect(adioPower(g)).toBe(5000);
  });

  it('Adio is itself a rested "ODYSSEY" Character: rested Adio + 1 other rested counts 2', () => {
    const g = pos({ characters: [rested(A), rested(O)] });
    expect(adioPower(g)).toBe(6000);
  });

  it('rested Adio alone is only 1 rested ODYSSEY Character: no bonus', () => {
    const g = pos({ characters: [rested(A)] });
    expect(adioPower(g)).toBe(5000);
  });

  it('active ODYSSEY Characters do not count', () => {
    const g = pos({ characters: [A, O, O, rested(O)] });
    expect(adioPower(g)).toBe(5000);
  });

  it('rested Characters that are not ODYSSEY do not count', () => {
    const g = pos({ characters: [A, rested(VN.c1), rested(VN.c2)] });
    expect(adioPower(g)).toBe(5000);
  });

  it('the opponent\'s rested ODYSSEY Characters do not count ("you have")', () => {
    const g = pos({ characters: [A] }, { characters: [rested(O), rested(O)] });
    expect(adioPower(g)).toBe(5000);
  });

  it('the bonus is +1000 once, not per extra rested Character', () => {
    const g = pos({ characters: [A, rested(O), rested(O), rested(O)] });
    expect(adioPower(g)).toBe(6000);
  });

  it("the bonus also applies during the opponent's turn", () => {
    const g = pos({ characters: [A, rested(O), rested(O)] }, {}, 'p2');
    expect(adioPower(g)).toBe(6000);
  });
});
