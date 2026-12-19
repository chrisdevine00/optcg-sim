/** OP01-084 Mr.2.Bon.Kurei(Bentham). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, times, BLUE } from './helpers.ts';
import { koByEffect } from './helpers-op01g4.ts';
import {
  attackLeader,
  BW,
  BW_EVENT,
  canPick,
  cardsOf,
  finishOrder,
  inert,
  mk,
  PLAIN_EVENT,
  V,
} from './helpers-op01g4.ts';

const ID = 'OP01-084';
// Top 5: a {Baroque Works} Event, a plain Event, two vanillas and a {Baroque Works} Character; a 6th below.
const DECK = [V.c1, BW_EVENT, PLAIN_EVENT, BW.c1, V.c2, V.c3, ...times(4, BLUE)];
const start = (don = 1, deck: string[] = DECK) => {
  const g = mk({ characters: [{ card: ID, don }], deck });
  inert(g, ...[BW_EVENT, PLAIN_EVENT, BW.c1].filter((c) => deck.includes(c)));
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP01-084 Mr.2.Bon.Kurei(Bentham)', () => {
  it('[DON!! x1][When Attacking]: looks at 5, adds up to 1 {Baroque Works} Event to your hand, the rest to the bottom', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', BW_EVENT))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', PLAIN_EVENT))).toBe(false); // an Event, not {Baroque Works}
    expect(canPick(g, g.find('p1', 'deck', BW.c1))).toBe(false); // {Baroque Works}, not an Event
    pick(g, [g.find('p1', 'deck', BW_EVENT)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([BW_EVENT]);
    const deck = cardsOf(g, 'p1', 'deck');
    expect(deck).toHaveLength(9);
    expect(deck[0]).toBe(V.c3); // the unlooked 6th card is now on top
  });

  it('QA-OP01 Q64: any color of Event can be taken (here a Purple one)', () => {
    const g = start();
    expect(g.card(g.find('p1', 'deck', BW_EVENT)).card).toBe(BW_EVENT);
    expect(canPick(g, g.find('p1', 'deck', BW_EVENT))).toBe(true);
  });

  it('QA-OP01 Q65: with no {Baroque Works} Event all 5 go to the bottom in any order', () => {
    const g = start(1, [V.c1, PLAIN_EVENT, BW.c1, V.c2, V.c4, V.c3, ...times(4, BLUE)]);
    expect(dec(g)).toMatchObject({ kind: 'choose', max: 0 });
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    const deck = cardsOf(g, 'p1', 'deck');
    expect(deck).toHaveLength(10);
    expect(deck[0]).toBe(V.c3);
  });

  it('"up to 1": may take nothing; without a DON!! card given nothing happens', () => {
    const g = start();
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    const h = start(0);
    expect(dec(h)?.kind).toBe('block');
  });

  it('the name is now the full [Mr.2.Bon.Kurei(Bentham)]: OP14-091 cannot play it ("other than [Mr.2.Bon.Kurei(Bentham)]")', () => {
    const OP14 = 'OP14-091';
    const g = mk({ characters: [OP14], hand: [ID, BW.c1] });
    inert(g, BW.c1);
    koByEffect(g, OP14);
    expect(canPick(g, g.find('p1', 'hand', BW.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', ID))).toBe(false);
    none(g);
  });
});
