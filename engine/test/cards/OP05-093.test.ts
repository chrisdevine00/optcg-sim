/** OP05-093 Rob Lucci: [On Play] place 3 trash cards at the deck bottom: K.O. up to 1 opposing Character cost 2 or less and up to 1 cost 1 or less. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, mk, settle } from './helpers-a09g1.ts';

const ID = 'OP05-093';
const T = ['OP03-084', 'OP03-087', 'OP03-082', 'OP03-085'];

const start = (opp: string[], trashCards = T) =>
  mk({ hand: [ID], trash: trashCards, costArea: { active: 5, rested: 0 } }, { characters: opp });

function payCost(g: ReturnType<typeof start>) {
  accept(g);
  pick(g, [
    g.find('p1', 'trash', T[0]!),
    g.find('p1', 'trash', T[1]!),
    g.find('p1', 'trash', T[2]!),
  ]);
  settle(g);
}

describe('OP05-093 Rob Lucci', () => {
  it('pays 3 trash cards and K.O.s one cost 2 or less and one cost 1 or less', () => {
    const g = start([V.c1, V.c2, V.c3]);
    play(g, ID);
    payCost(g);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-3)
        .map((c) => c.card)
        .sort(),
    ).toEqual([T[0], T[1], T[2]].sort());
  });

  it('the second K.O. cannot be the card the first one chose (cost-1 Character alone: one K.O.)', () => {
    const g = start([V.c1, V.c3]);
    play(g, ID);
    payCost(g);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(dec(g)?.kind === 'choose' ? canPick(g, g.find('p2', 'characters', V.c3)) : false).toBe(
      false,
    );
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
  });

  it('a cost-2 Character is not a candidate for the cost 1 or less K.O.', () => {
    const g = start([V.c2]);
    play(g, ID);
    payCost(g);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('a cost 3 Character is never a candidate', () => {
    const g = start([V.c3, V.c1]);
    play(g, ID);
    payCost(g);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    none(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"You may": declining the cost K.O.s nothing; with fewer than 3 trash cards no offer is made', () => {
    const g = start([V.c1]);
    play(g, ID);
    decline(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(g.zone('p1', 'trash')).toHaveLength(4);
    const h = start([V.c1], T.slice(0, 2));
    play(h, ID);
    expectDecision(h, 'main', 'p1');
    expect(h.zone('p2', 'characters')).toHaveLength(1);
    expect(hand(h, 'p1')).toEqual([]);
  });
});
