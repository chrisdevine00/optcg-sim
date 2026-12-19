/** OP05-043 Ulti. */
import { describe, expect, it } from 'vitest';
import { cardsOf, finishOrder } from './helpers-a09g1.ts';
import {
  canPick,
  dec,
  expectDecision,
  game,
  hand,
  MULTI,
  none,
  option,
  pick,
  play,
  PLAIN_BLUE,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-043';
const deck = [V.c1, V.c2, V.c3, V.c4, V.c5];

describe('OP05-043 Ulti', () => {
  const mk = (leader = MULTI) =>
    game({ leader, hand: [ID], deck, costArea: { active: 10, rested: 0 } }, { leader: PLAIN_BLUE });

  it('[On Play]: with a multicolored Leader, looks at 3, adds up to 1 card to your hand, the rest go to the top or bottom in any order', () => {
    const g = mk();
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c4))).toBe(false); // the 4th card is not looked at
    pick(g, [g.find('p1', 'deck', V.c2)]);
    expect(g.eventsOfType('CardRevealed').filter((e) => e.reason === 'effect')).toHaveLength(0); // not revealed
    option(g, 'bottom');
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after.slice(0, 2)).toEqual([V.c4, V.c5]);
    expect(after.slice(2).sort()).toEqual([V.c1, V.c3].sort());
  });

  it('the rest may go back on top', () => {
    const g = mk();
    play(g, ID);
    pick(g, [g.find('p1', 'deck', V.c1)]);
    option(g, 'top');
    finishOrder(g);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after.slice(0, 2).sort()).toEqual([V.c2, V.c3].sort());
    expect(after.slice(2)).toEqual([V.c4, V.c5]);
  });

  it('"up to 1": may add nothing', () => {
    const g = mk();
    play(g, ID);
    none(g);
    option(g, 'top');
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(5);
  });

  it('must not fire with a Leader of one color', () => {
    const g = mk('ST01-001');
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck')).toEqual(deck);
  });
});
