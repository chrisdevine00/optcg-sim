/** OP07-081 Kalifa. */
import { describe, expect, it } from 'vitest';
import { mk, OPP, V } from './helpers-op07g3.ts';

const ID = 'OP07-081';
const cost = (g: ReturnType<typeof mk>, c: string) => g.card(g.find('p2', 'characters', c)).cost;

describe('OP07-081 Kalifa', () => {
  it("[DON!! x1][Your Turn]: all of the opponent's Characters get -1 cost", () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 5, rested: 0 } },
      { characters: [V.c3, V.c5] },
    );
    expect(cost(g, V.c3)).toBe(2);
    expect(cost(g, V.c5)).toBe(4);
  });

  it('without a DON!! given to Kalifa there is no effect', () => {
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

  it('your own Characters are not changed', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }, V.c3], costArea: { active: 5, rested: 0 } },
      {},
    );
    expect(g.card(g.find('p1', 'characters', V.c3)).cost).toBe(3);
  });

  it('two Kalifas stack', () => {
    const g = mk(
      {
        characters: [
          { card: ID, don: 1 },
          { card: ID, don: 1 },
        ],
        costArea: { active: 5, rested: 0 },
      },
      { characters: [V.c3] },
    );
    expect(cost(g, V.c3)).toBe(1);
  });
});
