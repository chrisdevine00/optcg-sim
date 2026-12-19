/** OP01-056 Demon Face. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, trash } from './helpers.ts';
import { canPick, mk, restedCard, V } from './helpers-op01g3.ts';

const ID = 'OP01-056';
const start = () =>
  mk(
    { hand: [ID], costArea: { active: 6, rested: 0 } },
    { characters: [restedCard(V.c5), restedCard(V.c1), restedCard(V.c6), V.c2] },
  );

describe('OP01-056 Demon Face', () => {
  it('[Main] K.O.s up to 2 rested opposing Characters with a cost of 5 or less', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true); // cost 5: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false); // cost 6
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // active
    pick(g, [g.find('p2', 'characters', V.c5), g.find('p2', 'characters', V.c1)]);
    expect(
      g
        .zone('p2', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c2, V.c6].sort());
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('"up to 2": may K.O. just 1, or nobody', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    const h = start();
    play(h, ID);
    none(h);
    expect(h.zone('p2', 'characters')).toHaveLength(4);
  });
});
