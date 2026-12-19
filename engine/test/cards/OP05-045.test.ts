/** OP05-045 Stainless. */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  BLUE,
  canPick,
  cardsIn,
  isRested,
  mk,
  none,
  offeredAb,
  pick,
  rested,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-045';

describe('OP05-045 Stainless', () => {
  const act = (g: ReturnType<typeof mk>) => activate(g, at(g, 'p1', 'characters', ID), 'main');
  const board = () =>
    mk(
      { characters: [ID, V.c2, V.c3], hand: [BLUE, V.c7] },
      { characters: [V.c1, V.c4, rested(V.c2)] },
    );

  it("[Activate: Main] trash 1 card from your hand and rest this Character: places up to 1 Character with a cost of 2 or less at the bottom of its owner's deck", () => {
    const g = board();
    act(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([BLUE]);
    expect(isRested(g, at(g, 'p1', 'characters', ID))).toBe(true);
    pick(g, [at(g, 'p2', 'characters', V.c1)]);
    const deck = cardsIn(g, 'p2', 'deck');
    expect(deck).toHaveLength(11);
    expect(deck[deck.length - 1]).toBe(V.c1);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([]);
  });

  it("either player's Characters with a cost of 2 or less are offered (a cost of 3 or more and your Leader are not); an own one goes to its owner's deck", () => {
    const g = board();
    act(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(canPick(g, at(g, 'p1', 'characters', V.c2))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c2))).toBe(true); // rested is fine
    expect(canPick(g, at(g, 'p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, at(g, 'p2', 'characters', V.c4))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [at(g, 'p1', 'characters', V.c2)]);
    const deck = cardsIn(g, 'p1', 'deck');
    expect(deck[deck.length - 1]).toBe(V.c2);
  });

  it('"up to 1": the target may be skipped; the cost stays paid', () => {
    const g = board();
    act(g);
    pick(g, [g.find('p1', 'hand', V.c7)]);
    none(g);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([V.c7]);
    expect(isRested(g, at(g, 'p1', 'characters', ID))).toBe(true);
    expect(cardsIn(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('must not be offered with an empty hand or when Stainless is rested', () => {
    const empty = mk({ characters: [ID, V.c2], hand: [] });
    expect(offeredAb(empty, at(empty, 'p1', 'characters', ID), 'main')).toBe(false);
    const tired = mk({ characters: [rested(ID), V.c2], hand: [BLUE] });
    expect(offeredAb(tired, at(tired, 'p1', 'characters', ID), 'main')).toBe(false);
  });
});
