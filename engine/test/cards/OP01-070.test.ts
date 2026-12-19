/** OP01-070 Dracule Mihawk. */
import { describe, expect, it } from 'vitest';
import { none, pick, play } from './helpers.ts';
import { canPick, mk, V } from './helpers-op01g3.ts';

const ID = 'OP01-070';
const start = () =>
  mk(
    { hand: [ID], characters: [V.c2], costArea: { active: 10, rested: 0 } },
    { characters: [V.c7, V.c6] },
  );

describe('OP01-070 Dracule Mihawk', () => {
  it("[On Play] places up to 1 Character with a cost of 7 or less at the bottom of its owner's deck", () => {
    const g = start();
    const deck = g.zone('p2', 'deck').length;
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(true); // cost 7: the boundary
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c6]);
    const after = g.zone('p2', 'deck');
    expect(after).toHaveLength(deck + 1);
    expect(after[after.length - 1]!.card).toBe(V.c7);
  });

  it('QA-OP01 Q55: it can place your own Character; Mihawk himself (cost 9) cannot be chosen', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    const mine = g.zone('p1', 'deck');
    expect(mine[mine.length - 1]!.card).toBe(V.c2);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
