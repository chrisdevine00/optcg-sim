/**
 * OP01-084 Mr.2.Bon.Kurei(Bentham) (Blue Character, cost 3, 4000, Counter +2000, {Baroque Works}).
 * Card text: "[DON!! x1] [When Attacking] Look at 5 cards from the top of your deck; reveal up to 1
 * "Baroque Works" type Event card and add it to your hand. Then, place the rest at the bottom of your
 * deck in any order."
 * Q&A: with no {Baroque Works} Event, all the looked-at cards go to the bottom in any order.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  C4,
  choose,
  chooseNone,
  deck,
  deckOf,
  hand,
  kind,
  offered,
  orderAny,
  pos,
  revealedTo,
  S4,
  VN,
  decision,
} from './helpers-op01-ind-g4.ts';

const U = C4.mr2;
const BWE = C4.agents;
const BWE2 = C4.spada;
const NOT_BWE = S4.otherEvent;
const BWC = S4.bw4;
const SIXTH = VN.c6;

/** p1 attacks with Mr.2 (`don` DON!! attached) with this top of deck; the effect is pending afterwards. */
function game(top: string[], don = 1) {
  const g = pos({ characters: [{ card: U, don }], deck: deckOf([...top, SIXTH], 12, VN.c1) }, {});
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
  return g;
}

describe('OP01-084 Mr.2.Bon.Kurei(Bentham)', () => {
  it('offers the {Baroque Works} Events among the top 5', () => {
    const g = game([VN.c2, BWE, VN.c3, VN.c4, VN.c5]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([BWE]);
  });

  it('adds the chosen Event to the hand, and the 4 others go to the bottom of the deck', () => {
    const top = [VN.c2, BWE, VN.c3, VN.c4, VN.c5];
    const g = game(top);
    choose(g, [at(g, 'p1', 'deck', BWE)]);
    orderAny(g);
    expect(hand(g)).toEqual([BWE]);
    expect(deck(g)).toHaveLength(11);
    expect(deck(g)[0]).toBe(SIXTH);
    expect(deck(g).slice(-4).sort()).toEqual([VN.c2, VN.c3, VN.c4, VN.c5].sort());
  });

  it('is not offered: a non-{Baroque Works} Event, or a {Baroque Works} Character', () => {
    const g = game([NOT_BWE, BWC, BWE, VN.c1, VN.c2]);
    expect(offered(g)).toEqual([BWE]);
  });

  it('only the top 5 are looked at: a {Baroque Works} Event in 6th place is not offered', () => {
    const g = pos(
      { characters: [{ card: U, don: 1 }], deck: [VN.c2, VN.c3, VN.c4, VN.c5, VN.c1, BWE, VN.c1] },
      {},
    );
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    if (kind(g) === 'choose') expect(offered(g)).toEqual([]);
    expect(hand(g)).toEqual([]);
  });

  it('"up to 1": with two {Baroque Works} Events only one is added; the other goes to the bottom', () => {
    const g = game([BWE, BWE2, VN.c2, VN.c3, VN.c4]);
    expect(offered(g)).toEqual([BWE, BWE2].sort());
    choose(g, [at(g, 'p1', 'deck', BWE2)]);
    orderAny(g);
    expect(hand(g)).toEqual([BWE2]);
    expect(deck(g).slice(-4)).toContain(BWE);
  });

  it('"up to 1": may add nothing; all 5 cards go to the bottom', () => {
    const g = game([BWE, VN.c2, VN.c3, VN.c4, VN.c5]);
    chooseNone(g);
    orderAny(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)[0]).toBe(SIXTH);
    expect(deck(g).slice(-5).sort()).toEqual([BWE, VN.c2, VN.c3, VN.c4, VN.c5].sort());
  });

  it('(Q&A) no {Baroque Works} Event among the 5: all 5 are placed at the bottom in any order', () => {
    const g = game([VN.c2, NOT_BWE, BWC, VN.c3, VN.c4]);
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([]);
      chooseNone(g);
    }
    orderAny(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)[0]).toBe(SIXTH);
    expect(deck(g).slice(-5).sort()).toEqual([VN.c2, NOT_BWE, BWC, VN.c3, VN.c4].sort());
  });

  it('the added Event is revealed to the opponent', () => {
    const g = game([VN.c2, BWE, VN.c3, VN.c4, VN.c5]);
    choose(g, [at(g, 'p1', 'deck', BWE)]);
    orderAny(g);
    expect(revealedTo(g, 'p2')).toContain(BWE);
  });

  it('without a DON!! attached the effect does not happen', () => {
    const g = game([VN.c2, BWE, VN.c3, VN.c4, VN.c5], 0);
    expect(kind(g)).toBe('block');
    expect(decision(g)?.player).toBe('p2');
    expect(hand(g)).toEqual([]);
  });
});
