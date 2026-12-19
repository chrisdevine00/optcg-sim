/** OP06-081 Absalom. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, none, pick, play } from './helpers.ts';
import { canPick, mk, V } from './helpers-op06g3.ts';
import { finishOrder } from './helpers-luffyace.ts';

const ID = 'OP06-081';
const start = (p1: object = {}, p2: object = {}) =>
  mk({ hand: [ID], trash: [V.c1, V.c2, V.c3], ...p1 }, { characters: [V.c1, V.c2, V.c3], ...p2 });
const pay = (g: ReturnType<typeof start>) => {
  play(g, ID);
  accept(g);
  pick(g, [g.find('p1', 'trash', V.c1), g.find('p1', 'trash', V.c3)]);
  finishOrder(g);
};

describe('OP06-081 Absalom', () => {
  it('[On Play] return 2 cards from the trash to the bottom of the deck: K.O. up to 1 Character with a cost of 2 or less', () => {
    const g = start();
    pay(g);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c2]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c1, V.c3].sort());
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1, V.c3]);
  });

  it('may K.O. one of your own Characters too ("Character", not the opponent\'s)', () => {
    const g = start({ characters: [V.c1] });
    pay(g);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('Absalom himself has cost 4: he is not a candidate; "up to 1" may K.O. nobody', () => {
    const g = start();
    pay(g);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('"You may": declining returns no cards and K.O.s nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(g.zone('p1', 'trash')).toHaveLength(3);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with fewer than 2 cards in the trash the cost cannot be paid', () => {
    const g = start({ trash: [V.c1] });
    play(g, ID);
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
  });
});
