/** P-027 General Franky. QA-PROMO Q14, Q15. */
import { describe, expect, it } from 'vitest';
import { ch, addPower, mk, OPP, plant, V } from './helpers-st0109g7.ts';

const ID = 'P-027';

describe('P-027 General Franky', () => {
  it("[Opponent's Turn]: your Characters with 3000 base power or less gain +1000 power", () => {
    const g = mk({ characters: [ID, V.c1, V.c2] }, {}, OPP); // 3000, 4000
    expect(g.power(ch(g, 'p1', V.c1))).toBe(4000);
    expect(g.power(ch(g, 'p1', V.c2))).toBe(4000); // base 4000: no bonus
    expect(g.power(ch(g, 'p1', ID))).toBe(4000); // its own base power is 4000
  });

  it('only on the opponent\'s turn: on your turn there is no bonus', () => {
    const g = mk({ characters: [ID, V.c1] });
    expect(g.power(ch(g, 'p1', V.c1))).toBe(3000);
  });

  it('Q14: "base power" is the printed power: a Character raised above 3000 still gains it, one raised from 4000 does not', () => {
    const g = mk({ characters: [ID, V.c1, V.c2] }, {}, OPP);
    addPower(g, ch(g, 'p1', V.c1), 2000, 'p2', 4);
    addPower(g, ch(g, 'p1', V.c2), -2000, 'p2', 4);
    expect(g.power(ch(g, 'p1', V.c1))).toBe(6000); // 3000 + 2000 + 1000
    expect(g.power(ch(g, 'p1', V.c2))).toBe(2000); // 4000 - 2000, still base 4000
  });

  it('Q15: two of this card stack: +2000', () => {
    const g = mk({ characters: [ID, ID, V.c1] }, {}, OPP);
    expect(g.power(ch(g, 'p1', V.c1))).toBe(5000);
  });

  it("only your own Characters gain it, not the opponent's", () => {
    const g = mk({ characters: [ID] }, { characters: [V.c1] }, OPP);
    expect(g.power(ch(g, 'p2', V.c1))).toBe(3000);
  });

  it('is also treated as [Franky] for the rules (a name filter finds it)', () => {
    const g = mk({ characters: [ID, V.c1] });
    plant(g, 'p1', { ko: { from: 'characters', owner: 'you', filter: { name: 'Franky' } } });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c1]);
  });
});
