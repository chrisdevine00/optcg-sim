/** OP03-003 Izo. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, ids, mk, settle } from './helpers-op03g1.ts';

const ID = 'OP03-003';
const WB = 'OP03-010'; // Fossa, {Whitebeard Pirates}, [Blocker]
const WB2 = 'OP03-009'; // Haruta, {Whitebeard Pirates}
const start = (deck: string[]) => {
  const g = mk({ hand: [ID], deck, costArea: { active: 10, rested: 0 } });
  play(g, ID);
  return g;
};

describe('OP03-003 Izo', () => {
  it('[On Play]: look at 5, reveal up to 1 card with a type including {Whitebeard Pirates} other than [Izo], add it to your hand; the rest go to the bottom in any order', () => {
    const g = start([V.c1, WB, V.c2, V.c3, V.c4, V.c5]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'deck', WB)]);
    expect(hand(g, 'p1')).toEqual([WB]);
    settle(g);
    // the unlooked 6th card stays on top; the 4 others went to the bottom
    expect(ids(g, 'p1', 'deck')[0]).toBe(V.c5);
    expect(ids(g, 'p1', 'deck')).toHaveLength(5);
  });

  it('another [Izo] is not a candidate, a {Whitebeard Pirates} card is', () => {
    const g = start([ID, WB2, V.c1, V.c2, V.c3, V.c4]);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', WB2))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
  });

  it('"up to 1": may take nothing', () => {
    const g = start([V.c1, WB, V.c2, V.c3, V.c4, V.c5]);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('only the top 5 are looked at: a {Whitebeard Pirates} card in 6th place is not offered', () => {
    const g = start([V.c1, V.c2, V.c3, V.c4, V.c5, WB]);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
