/** OP05-028 Donquixote Doflamingo. */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canPick,
  cardsIn,
  dec,
  mk,
  none,
  offeredAb,
  OPP,
  pick,
  rested,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-028';

describe('OP05-028 Donquixote Doflamingo', () => {
  const setup = () =>
    mk({ characters: [ID] }, { characters: [rested(V.c2), V.c1, rested(V.c3), rested(V.c1)] });

  it("[Activate: Main]: trash this Character: K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less", () => {
    const g = setup();
    activate(g, g.find('p1', 'characters', ID), 'main');
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
    expect(cardsIn(g, 'p2', 'characters')).not.toContain(V.c2);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([V.c2]);
  });

  it('only rested Characters of cost 2 or less are offered (active and cost 3 are not)', () => {
    const g = setup();
    activate(g, g.find('p1', 'characters', ID), 'main');
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c1, 1))).toBe(true); // the rested cost-1
    expect(canPick(g, g.find('p2', 'characters', V.c1, 0))).toBe(false); // active
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // cost 3
  });

  it('"up to 1": the target may be skipped, and the cost (trashing itself) is still paid', () => {
    const g = setup();
    activate(g, g.find('p1', 'characters', ID), 'main');
    none(g);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
    expect(cardsIn(g, 'p2', 'characters')).toHaveLength(4);
  });

  it('K.O. is exactly 1 Character', () => {
    const g = setup();
    activate(g, g.find('p1', 'characters', ID), 'main');
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(cardsIn(g, 'p2', 'characters')).toHaveLength(3);
  });

  it("must not be offered on the opponent's turn", () => {
    const g = mk({ characters: [ID] }, { characters: [rested(V.c2)] }, OPP);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'main')).toBe(false);
    expect(dec(g)?.kind).toBe('main');
  });
});
