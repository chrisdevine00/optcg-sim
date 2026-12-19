/** OP05-051 Borsalino. */
import { describe, expect, it } from 'vitest';
import { at, canPick, cardsIn, mk, none, pick, play, rested, V } from './helpers-op05g2.ts';

const ID = 'OP05-051';

describe('OP05-051 Borsalino', () => {
  const setup = () =>
    mk({ hand: [ID], characters: [V.c4, V.c5] }, { characters: [V.c1, V.c4, rested(V.c3), V.c5] });

  it("[On Play]: places up to 1 Character with a cost of 4 or less at the bottom of its owner's deck", () => {
    const g = setup();
    play(g, ID);
    expect(canPick(g, at(g, 'p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c5))).toBe(false); // cost 5
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    const deck = cardsIn(g, 'p2', 'deck');
    expect(deck).toHaveLength(11);
    expect(deck[deck.length - 1]).toBe(V.c4);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([]);
  });

  it("either player's Character: your own goes to the bottom of your deck; a rested one qualifies", () => {
    const g = setup();
    play(g, ID);
    expect(canPick(g, at(g, 'p1', 'characters', V.c4))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c3))).toBe(true);
    pick(g, [at(g, 'p1', 'characters', V.c4)]);
    const deck = cardsIn(g, 'p1', 'deck');
    expect(deck[deck.length - 1]).toBe(V.c4);
    expect(cardsIn(g, 'p1', 'characters')).not.toContain(V.c4);
  });

  it('Borsalino himself (cost 7) is not a candidate; the Leaders are not either', () => {
    const g = setup();
    play(g, ID);
    expect(canPick(g, at(g, 'p1', 'characters', ID))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });

  it('"up to 1": may be skipped', () => {
    const g = setup();
    play(g, ID);
    none(g);
    expect(cardsIn(g, 'p2', 'characters')).toHaveLength(4);
  });
});
