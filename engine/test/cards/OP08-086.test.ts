/** OP08-086 Ginrummy. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, pick, play, trash } from './helpers.ts';
import { ids, mk, shiftCost, V } from './helpers-op08g4.ts';

const ID = 'OP08-086';
/** p2 has a cost 1 Character lowered to cost 0 (a printed cost of 0 does not exist in vanillas). */
const withZero = (p1 = {}) => {
  const g = mk({ hand: [ID], ...p1 }, { characters: [V.c1, V.c4] });
  shiftCost(g, g.find('p2', 'characters', V.c1), -1);
  return g;
};

describe('OP08-086 Ginrummy', () => {
  it('[On Play]: if the opponent has a cost 0 Character, draw 2 then trash 2 cards from your hand', () => {
    const g = withZero();
    const top2 = g
      .zone('p1', 'deck')
      .slice(0, 2)
      .map((c) => c.card);
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(hand(g, 'p1')).toEqual(top2);
    pick(
      g,
      g.zone('p1', 'hand').map((c) => c.instance),
    );
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toHaveLength(2);
  });

  it('exactly 2 are trashed, a card already in hand may be one of them', () => {
    const g = withZero({ hand: [ID, V.c3] });
    play(g, ID);
    pick(g, [
      g.find('p1', 'hand', V.c3),
      g.zone('p1', 'hand').find((c) => c.card !== V.c3)!.instance,
    ]);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(trash(g, 'p1')).toHaveLength(2);
    expect(trash(g, 'p1')).toContain(V.c3);
  });

  it('with no cost 0 opposing Character (cost 1 only) nothing happens', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('only the opponent counts: your own cost 0 Character does not', () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c4] });
    shiftCost(g, g.find('p1', 'characters', V.c1), -1);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('the cost is read as current cost: a Character lowered to 0 counts, one lowered to 1 does not', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c2] });
    shiftCost(g, g.find('p2', 'characters', V.c2), -1);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p1', 'hand')).toEqual([]);
  });
});
