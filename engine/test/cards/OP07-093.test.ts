/** OP07-093 Rob Lucci. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, ids, mk } from './helpers-op07g4.ts';
import { orderAll } from './helpers-w3s.ts';

const ID = 'OP07-093';
const trash = [V.c1, V.c2, V.c3, V.c4];

const start = (p1: object = {}, p2: object = {}) => {
  const g = mk(
    { hand: [ID], trash, deck: [V.c1], ...p1 },
    { hand: [V.c1, V.c2], trash: [V.c5], deck: [V.c3], ...p2 },
  );
  play(g, ID);
  return g;
};
const payCost = (g: ReturnType<typeof start>) => {
  accept(g);
  pick(g, [g.find('p1', 'trash', V.c1), g.find('p1', 'trash', V.c2), g.find('p1', 'trash', V.c3)]);
  orderAll(g);
};

describe('OP07-093 Rob Lucci', () => {
  it('[On Play]: place 3 cards from your trash at the bottom of your deck: the opponent trashes 1 card of their choice from their hand', () => {
    const g = start();
    expectDecision(g, 'optional', 'p1');
    payCost(g);
    expect(g.zone('p1', 'deck')).toHaveLength(4);
    expect(ids(g, 'p1', 'trash')).toEqual([V.c4]);
    expectDecision(g, 'choose', 'p2'); // the opponent picks the card to trash
    pick(g, [g.find('p2', 'hand', V.c2)]);
    expect(ids(g, 'p2', 'hand')).toEqual([V.c1]);
    expect(ids(g, 'p2', 'trash')).toContain(V.c2);
  });

  it("then you may place up to 1 card from your opponent's trash at the bottom of their deck", () => {
    const g = start();
    payCost(g);
    pick(g, [g.find('p2', 'hand', V.c2)]);
    expectDecision(g, 'choose', 'p1'); // chosen by you
    expect(canPick(g, g.find('p2', 'trash', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'trash', V.c2))).toBe(true); // the card just trashed counts (QA-OP07 Q24)
    expect(canPick(g, g.find('p1', 'trash', V.c4))).toBe(false); // your own trash is not a candidate
    pick(g, [g.find('p2', 'trash', V.c5)]);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c2]);
    const deck = ids(g, 'p2', 'deck');
    expect(deck).toHaveLength(2);
    expect(deck[deck.length - 1]).toBe(V.c5); // at the bottom of THEIR deck
  });

  it('"up to 1": may place nothing', () => {
    const g = start();
    payCost(g);
    pick(g, [g.find('p2', 'hand', V.c1)]);
    none(g);
    expect(ids(g, 'p2', 'trash').sort()).toEqual([V.c1, V.c5].sort());
    expect(ids(g, 'p2', 'deck')).toEqual([V.c3]);
  });

  it('may be declined: nothing is placed and the opponent trashes nothing', () => {
    const g = start();
    decline(g);
    expect(ids(g, 'p1', 'trash')).toHaveLength(4);
    expect(ids(g, 'p2', 'hand')).toHaveLength(2);
    expectDecision(g, 'main', 'p1');
  });

  it('with fewer than 3 cards in your trash the cost cannot be paid', () => {
    const g = start({ trash: [V.c1, V.c2] });
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p2', 'hand')).toHaveLength(2);
  });

  it('an opponent with an empty hand trashes nothing, and the trash step is still offered', () => {
    const g = start({}, { hand: [] });
    payCost(g);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'trash', V.c5))).toBe(true);
  });
});
