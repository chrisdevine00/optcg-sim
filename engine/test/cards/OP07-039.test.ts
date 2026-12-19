/** OP07-039 Edward Weevil. */
import { describe, expect, it } from 'vitest';
import { at, expectDecision, finishOrder, mk, option, V } from './helpers-op07g2.ts';

const ID = 'OP07-039';
const DECK = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6];
const attack = (don: number) => {
  const g = mk({ characters: [{ card: ID, don }], deck: DECK, costArea: { active: 8, rested: 0 } });
  g.act({ type: 'attack', attacker: at(g, 'p1', 'characters', ID), target: g.leader('p2') });
  return g;
};
const deckOf = (g: ReturnType<typeof attack>) => g.zone('p1', 'deck').map((c) => c.card);

describe('OP07-039 Edward Weevil', () => {
  it('[DON!! x1] [When Attacking]: looks at 3 and places them at the bottom, in any order', () => {
    const g = attack(1);
    expectDecision(g, 'choose', 'p1');
    option(g, 'bottom');
    finishOrder(g);
    expect(deckOf(g).slice(0, 3)).toEqual([V.c4, V.c5, V.c6]);
    expect(deckOf(g).slice(3).sort()).toEqual([V.c1, V.c2, V.c3].sort());
  });

  it('all three may go back on top', () => {
    const g = attack(1);
    option(g, 'top');
    finishOrder(g);
    expect(deckOf(g).slice(0, 3).sort()).toEqual([V.c1, V.c2, V.c3].sort());
    expect(deckOf(g).slice(3)).toEqual([V.c4, V.c5, V.c6]);
  });

  it('without a DON!! given nothing is looked at', () => {
    const g = attack(0);
    expectDecision(g, 'block', 'p2');
    expect(deckOf(g)).toEqual(DECK);
  });

  it('draws nothing: the hand does not change', () => {
    const g = attack(2);
    option(g, 'top');
    finishOrder(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });
});
