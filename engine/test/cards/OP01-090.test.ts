/** OP01-090 Baroque Works. */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, expectDecision, hand, none, pick, play, times, trash } from './helpers.ts';
import {
  BW,
  BW_EVENT,
  canPick,
  cardsOf,
  FORMER_BW,
  finishOrder,
  inert,
  mk,
  V,
} from './helpers-op01g4.ts';

const ID = 'OP01-090';
const DECK = [V.c1, BW.c1, BW_EVENT, ID, FORMER_BW, V.c3, ...times(4, BLUE)];
const start = (deck: string[] = DECK) => {
  const g = mk({ hand: [ID], deck });
  inert(g, BW.c1, BW_EVENT);
  play(g, ID);
  return g;
};

describe('OP01-090 Baroque Works', () => {
  it('[Main]: looks at 5, adds up to 1 {Baroque Works} card other than [Baroque Works] to your hand, the rest to the bottom', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', BW.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false); // another [Baroque Works]: excluded
    expect(canPick(g, g.find('p1', 'deck', FORMER_BW))).toBe(false); // {Former Baroque Works}: not the exact type
    pick(g, [g.find('p1', 'deck', BW.c1)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([BW.c1]);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(V.c3); // the unlooked 6th card is on top
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(9);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('any category: a {Baroque Works} Event can be taken too', () => {
    const g = start();
    expect(canPick(g, g.find('p1', 'deck', BW_EVENT))).toBe(true);
    pick(g, [g.find('p1', 'deck', BW_EVENT)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([BW_EVENT]);
  });

  it('"up to 1": may take nothing: all 5 go to the bottom in any order', () => {
    const g = start();
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    const deck = cardsOf(g, 'p1', 'deck');
    expect(deck[0]).toBe(V.c3);
    expect(deck).toHaveLength(10);
  });

  it('with no candidate in the top 5 the pick is asked at max 0', () => {
    const g = start([V.c1, V.c2, ID, V.c4, V.c5, BW.c1, ...times(4, BLUE)]);
    expect(dec(g)).toMatchObject({ kind: 'choose', max: 0 });
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('a card past the fifth is not looked at', () => {
    const g = start([V.c1, V.c2, V.c4, V.c5, V.c6, BW.c1, ...times(4, BLUE)]);
    expect(dec(g)).toMatchObject({ kind: 'choose', max: 0 });
  });
});
