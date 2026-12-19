/** OP07-092 Joseph. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, CP, EGG, ids, mk } from './helpers-op07g4.ts';
import { orderAll } from './helpers-w3s.ts';

const ID = 'OP07-092';
const trash = [CP.c2, CP.c3, CP.c4, V.c3];

const start = (p1: object = {}, p2: object = {}) => {
  const g = mk({ hand: [ID], trash, deck: [V.c1], ...p1 }, { characters: [V.c1, V.c2], ...p2 });
  play(g, ID);
  return g;
};

describe('OP07-092 Joseph', () => {
  it("[On Play]: place 2 {CP} cards from your trash at the bottom of your deck: K.O. up to 1 of the opponent's Characters with cost 1 or less", () => {
    const g = start();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(canPick(g, g.find('p1', 'trash', V.c3))).toBe(false); // no {CP} type
    pick(g, [g.find('p1', 'trash', CP.c2), g.find('p1', 'trash', CP.c4)]);
    orderAll(g);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
    expect(ids(g, 'p1', 'trash').sort()).toEqual([CP.c3, V.c3].sort());
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // cost 2
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2]);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c1]);
  });

  it("may be declined: nothing is placed and nothing is K.O.'d", () => {
    const g = start();
    decline(g);
    expect(ids(g, 'p1', 'trash')).toHaveLength(4);
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
    expectDecision(g, 'main', 'p1');
  });

  it('with fewer than 2 {CP} cards in the trash the cost cannot be paid', () => {
    const g = start({ trash: [CP.c2, V.c3, V.c4, EGG.c1] });
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": may K.O. nothing after the cost was paid', () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p1', 'trash', CP.c2), g.find('p1', 'trash', CP.c3)]);
    orderAll(g);
    none(g);
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
    expect(ids(g, 'p1', 'trash')).toHaveLength(2);
  });

  it('with no opponent Character of cost 1 or less the K.O. is not asked (the cost is still paid)', () => {
    const g = start({}, { characters: [V.c2] });
    accept(g);
    pick(g, [g.find('p1', 'trash', CP.c2), g.find('p1', 'trash', CP.c3)]);
    orderAll(g);
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2]);
  });
});
