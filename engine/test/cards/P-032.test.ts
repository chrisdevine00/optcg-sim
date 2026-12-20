/** P-032 Sengoku. QA-PROMO Q17, Q18. */
import { describe, expect, it } from 'vitest';
import { addCost, ch, koNow, mk, OPP, V } from './helpers-st0109g7.ts';

const ID = 'P-032';
const cost = (g: ReturnType<typeof mk>, c: string) => g.card(ch(g, 'p2', c)).cost;
const sengoku = (extra = {}) =>
  mk(
    { characters: [{ card: ID, don: 1 }], costArea: { active: 5, rested: 0 } },
    { characters: [V.c3, V.c5], ...extra },
  );

describe('P-032 Sengoku', () => {
  it("[DON!! x1] [Your Turn]: all of your opponent's Characters get -2 cost", () => {
    const g = sengoku();
    expect(cost(g, V.c3)).toBe(1);
    expect(cost(g, V.c5)).toBe(3);
  });

  it('without a DON!! given there is no effect', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c3] });
    expect(cost(g, V.c3)).toBe(3);
  });

  it("only on your turn: on the opponent's turn their costs are normal", () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 5, rested: 0 } },
      { characters: [V.c3] },
      OPP,
    );
    expect(cost(g, V.c3)).toBe(3);
  });

  it('Q17: only Characters on the field: a Character in the opponent hand is not lowered', () => {
    const g = sengoku({ hand: [V.c3] });
    expect(g.card(g.find('p2', 'hand', V.c3)).cost).toBe(3);
  });

  it('your own Characters are not changed', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }, V.c3], costArea: { active: 5, rested: 0 } },
      {},
    );
    expect(g.card(ch(g, 'p1', V.c3)).cost).toBe(3);
  });

  it('Q18: with a further -2 (to 0), when Sengoku leaves the field the cost comes back to 1', () => {
    const g = sengoku();
    addCost(g, ch(g, 'p2', V.c3), -2);
    expect(cost(g, V.c3)).toBe(0);
    koNow(g, ch(g, 'p1', ID), 'p2');
    expect(cost(g, V.c3)).toBe(1);
  });
});
