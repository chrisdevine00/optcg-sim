/** OP03-074 Top Knot (Event, cost 2). */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, none, payDon, pick, play } from './helpers.ts';
import { canPick, cardsIn, damageGame, gone, mk, V } from './helpers-op03g4.ts';

const ID = 'OP03-074';
const start = (active = 5) =>
  mk(
    { hand: [ID], costArea: { active, rested: 0 } },
    { characters: [V.c3, V.c4, V.c5], deck: [V.c1, V.c2] },
  );

describe('OP03-074 Top Knot', () => {
  it("[Main] DON!! -2: places up to 1 opponent Character with a cost of 4 or less at the bottom of its owner's deck", () => {
    const g = start();
    const before = don(g, 'p1').deck;
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true); // cost 4: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(gone(g, V.c4)).toBe(true);
    expect(cardsIn(g, 'p2', 'deck')).toEqual([V.c1, V.c2, V.c4]);
    expect(don(g, 'p1').deck).toBe(before + 2);
  });

  it('declining pays no DON!! and moves nothing; "up to 1" may place none', () => {
    const g = start();
    const before = don(g, 'p1').deck;
    play(g, ID);
    decline(g);
    expect(don(g, 'p1').deck).toBe(before);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    const h = start();
    play(h, ID);
    accept(h);
    payDon(h);
    none(h);
    expect(h.zone('p2', 'characters')).toHaveLength(3);
    expect(cardsIn(h, 'p2', 'deck')).toEqual([V.c1, V.c2]);
  });

  it('with exactly 2 DON!! on the field, the 2 that paid the Event are returned (rested DON!! count)', () => {
    const g = start(2);
    play(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 0 });
    expect(gone(g, V.c3)).toBe(true);
  });

  it('[Trigger] activates the [Main]', () => {
    const g = damageGame(
      ID,
      { leader: 'ST03-001', costArea: { active: 2, rested: 0 } },
      { characters: [V.c3], deck: [V.c1] },
    );
    g.act({ type: 'trigger', activate: true });
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(gone(g, V.c3)).toBe(true);
    expect(cardsIn(g, 'p2', 'deck').at(-1)).toBe(V.c3);
  });

  it('the Character placed is not K.O.\'d: it goes to the deck, not the trash', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([]);
  });
});
