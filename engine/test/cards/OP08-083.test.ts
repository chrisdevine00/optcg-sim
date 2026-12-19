/** OP08-083 Sheepshead. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { mk } from './helpers-op08g3.ts';

const ID = 'OP08-083';
const costs = (g: ReturnType<typeof mk>) =>
  g.zone('p2', 'characters').map((c) => g.card(c.instance).cost);
const p2chars = [V.c1, V.c3, V.c7];

describe('OP08-083 Sheepshead', () => {
  it("[DON!! x1] [Your Turn] gives all your opponent's Characters −1 cost", () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 5, rested: 0 } },
      { characters: p2chars },
    );
    expect(costs(g)).toEqual([0, 2, 6]);
  });

  it('without a DON!! given to it there is no effect', () => {
    const g = mk({ characters: [ID] }, { characters: p2chars });
    expect(costs(g)).toEqual([1, 3, 7]);
  });

  it('it lasts only on your turn', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 5, rested: 0 } },
      { characters: p2chars },
      { turn: 4, activePlayer: 'p2' },
    );
    expect(costs(g)).toEqual([1, 3, 7]);
  });

  it("only the opponent's Characters: your own are not changed", () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }, V.c4], costArea: { active: 5, rested: 0 } },
      { characters: p2chars },
    );
    expect(g.card(g.find('p1', 'characters', V.c4)).cost).toBe(4);
    expect(g.card(g.find('p1', 'characters', ID)).cost).toBe(2);
  });

  it('two Sheepsheads stack', () => {
    const g = mk(
      {
        characters: [
          { card: ID, don: 1 },
          { card: ID, don: 1 },
        ],
        costArea: { active: 5, rested: 0 },
      },
      { characters: p2chars },
    );
    expect(costs(g)).toEqual([0, 1, 5]);
  });
});
