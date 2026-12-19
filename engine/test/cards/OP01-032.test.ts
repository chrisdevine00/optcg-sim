/** OP01-032 Ashura Doji. */
import { describe, expect, it } from 'vitest';
import { mk, restedCard, V } from './helpers-op01g2.ts';

const ID = 'OP01-032';
/** Doji's power with these p1 / p2 Characters (his own turn, or the opponent's with `opp`). */
const power = (
  don: number,
  p2chars: NonNullable<Parameters<typeof mk>[1]>['characters'],
  p1extra: string[] = [],
  opp = false,
) => {
  const g = mk(
    { characters: [{ card: ID, don }, ...p1extra] },
    { characters: p2chars },
    opp ? { turn: 4, activePlayer: 'p2' } : {},
  );
  return g.power(g.find('p1', 'characters', ID));
};

describe('OP01-032 Ashura Doji', () => {
  it('[DON!! x1] with 2 or more rested opposing Characters: +2000 power (4000 + 1000 for the DON!! + 2000)', () => {
    expect(power(1, [restedCard(V.c1), restedCard(V.c2)])).toBe(7000);
    expect(power(1, [restedCard(V.c1), restedCard(V.c2), restedCard(V.c3)])).toBe(7000);
  });

  it('boundary: 1 rested Character is not enough', () => {
    expect(power(1, [restedCard(V.c1), V.c2])).toBe(5000);
    expect(power(1, [V.c1, V.c2])).toBe(5000);
  });

  it('must not apply without a DON!! card given', () => {
    expect(power(0, [restedCard(V.c1), restedCard(V.c2)])).toBe(4000);
  });

  it("must not count your own rested Characters, only the opponent's", () => {
    expect(power(1, [restedCard(V.c1)], [V.c2 as string])).toBe(5000);
    const g = mk(
      {
        characters: [
          { card: ID, don: 1 },
          restedCard(V.c2) as unknown as string,
          restedCard(V.c3) as unknown as string,
        ],
      },
      { characters: [V.c1] },
    );
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });

  it("also applies on the opponent's turn (the DON!! bonus itself is for your turn only)", () => {
    expect(power(1, [restedCard(V.c1), restedCard(V.c2)], [], true)).toBe(6000);
    expect(power(1, [V.c1, restedCard(V.c2)], [], true)).toBe(4000);
  });
});
