/** OP06-059 White Snake. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, option, pick, V } from './helpers.ts';
import { counterStep, finishOrder, useCounter } from './helpers-luffyace.ts';
import { damageGame, RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-059';
const start = () =>
  counterStep({
    leader: RED_LEADER,
    hand: [ID],
    deck: [V.c2, V.c3, V.c4, V.c5],
    costArea: { active: 2, rested: 0 },
  });

describe('OP06-059 White Snake', () => {
  it('[Counter] gives up to 1 Leader or Character +1000 power during this turn and draws 1', () => {
    const g = start();
    useCounter(g, ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('the draw happens even when no card is chosen for the +1000 ("up to 1")', () => {
    const g = start();
    useCounter(g, ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('[Trigger] looks at 5 cards and places them at the top or bottom in any order', () => {
    const g = damageGame(ID, {
      leader: RED_LEADER,
      deck: [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7],
    });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    option(g, 'bottom');
    finishOrder(g);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
    // The 5 looked at went to the bottom; the 2 unseen are on top.
    expect(
      g
        .zone('p1', 'deck')
        .slice(0, 2)
        .map((c) => c.card),
    ).toEqual([V.c6, V.c7]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c1, V.c2, V.c3, V.c4, V.c5].sort());
  });

  it('[Trigger] top: all 5 go back on top', () => {
    const g = damageGame(ID, {
      leader: RED_LEADER,
      deck: [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7],
    });
    g.act({ type: 'trigger', activate: true });
    option(g, 'top');
    finishOrder(g);
    expect(
      g
        .zone('p1', 'deck')
        .slice(5)
        .map((c) => c.card),
    ).toEqual([V.c6, V.c7]);
  });
});
