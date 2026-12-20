/** ST07-010 Charlotte Linlin. QA-ST07 Q4, Q5, Q6. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, ids, mk, mode, play, V } from './helpers-st0109g5.ts';

const ID = 'ST07-010';
const start = (p1: object = {}, p2: object = {}) => {
  const g = mk(
    { hand: [ID], life: [V.c1, V.c2, V.c3], deck: [V.c4, V.c5, V.c6], ...p1 },
    { life: [V.c5, V.c6, V.c7], ...p2 },
  );
  play(g, ID);
  return g;
};

describe('ST07-010 Charlotte Linlin', () => {
  it('[On Play]: the opponent is the one who chooses', () => {
    const g = start();
    expectDecision(g, 'choose', 'p2');
    expect(dec(g)!.options).toHaveLength(2);
  });

  it("Q4: choosing the trash mode trashes the top card of the activating player's opponent's Life", () => {
    const g = start();
    mode(g, 0);
    expect(ids(g, 'p2', 'life')).toEqual([V.c6, V.c7]);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c5]);
    expect(ids(g, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
  });

  it("Q5: choosing the add mode puts the top card of the activating player's deck on top of that player's Life", () => {
    const g = start();
    mode(g, 1);
    expect(ids(g, 'p1', 'life')).toEqual([V.c4, V.c1, V.c2, V.c3]);
    expect(ids(g, 'p1', 'deck')).toEqual([V.c5, V.c6]);
    expect(ids(g, 'p2', 'life')).toHaveLength(3);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('Q6: the trash mode may be chosen when the opponent has 0 Life cards; nothing happens', () => {
    const g = start({}, { life: [] });
    expectDecision(g, 'choose', 'p2');
    mode(g, 0);
    expect(ids(g, 'p2', 'life')).toEqual([]);
    expect(ids(g, 'p2', 'trash')).toEqual([]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('the add mode with an empty deck adds nothing', () => {
    const g = start({ deck: [] });
    mode(g, 1);
    expect(ids(g, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
  });
});
