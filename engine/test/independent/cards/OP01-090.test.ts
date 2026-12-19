/**
 * OP01-090 Baroque Works (Blue Event, cost 1, {Baroque Works}).
 * Card text: "[Main] Look at 5 cards from the top of your deck; reveal up to 1 "Baroque Works" type
 * card other than [Baroque Works] and add it to your hand. Then, place the rest at the bottom of your
 * deck in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  canCounterWith,
  C4,
  choose,
  chooseNone,
  deck,
  deckOf,
  hand,
  kind,
  offered,
  orderAny,
  playFromHand,
  pos,
  restedDon,
  revealedTo,
  S4,
  toCounterStep,
  trash,
  VN,
} from './helpers-op01-ind-g4.ts';

const E = C4.bwEvent;
const BWC = S4.bw4;
const BWE = C4.agents;
const SIXTH = VN.c6;

function game(top: string[]) {
  const g = pos({ hand: [E], deck: deckOf([...top, SIXTH], 12, VN.c1) });
  playFromHand(g, E);
  return g;
}

describe('OP01-090 Baroque Works', () => {
  it('offers {Baroque Works} cards of the top 5: Characters and Events alike', () => {
    const g = game([VN.c2, BWC, BWE, VN.c3, VN.c4]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([BWC, BWE].sort());
  });

  it('adds the chosen card to the hand; the other 4 go to the bottom of the deck, 6th card on top', () => {
    const g = game([VN.c2, BWC, VN.c3, VN.c4, VN.c5]);
    choose(g, [at(g, 'p1', 'deck', BWC)]);
    orderAny(g);
    expect(hand(g)).toEqual([BWC]);
    expect(deck(g)).toHaveLength(11);
    expect(deck(g)[0]).toBe(SIXTH);
    expect(deck(g).slice(-4).sort()).toEqual([VN.c2, VN.c3, VN.c4, VN.c5].sort());
  });

  it('a card named [Baroque Works] (another copy of this Event) is not offered', () => {
    const g = game([E, BWC, VN.c2, VN.c3, VN.c4]);
    expect(offered(g)).toEqual([BWC]);
  });

  it('non-{Baroque Works} cards, including Events of other types, are not offered', () => {
    const g = game([S4.otherEvent, VN.c2, VN.c3, BWE, VN.c4]);
    expect(offered(g)).toEqual([BWE]);
  });

  it('only the top 5 are looked at: a {Baroque Works} card in 6th place is not offered', () => {
    const g = pos({ hand: [E], deck: [VN.c2, VN.c3, VN.c4, VN.c5, VN.c1, BWC, VN.c1] });
    playFromHand(g, E);
    if (kind(g) === 'choose') expect(offered(g)).toEqual([]);
    expect(hand(g)).toEqual([]);
  });

  it('"up to 1": at most one card is added when two qualify', () => {
    const g = game([BWC, BWE, VN.c2, VN.c3, VN.c4]);
    choose(g, [at(g, 'p1', 'deck', BWE)]);
    orderAny(g);
    expect(hand(g)).toEqual([BWE]);
    expect(deck(g).slice(-4)).toContain(BWC);
  });

  it('"up to 1": may add nothing; all 5 cards go to the bottom', () => {
    const g = game([BWC, VN.c2, VN.c3, VN.c4, VN.c5]);
    chooseNone(g);
    orderAny(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)[0]).toBe(SIXTH);
    expect(deck(g).slice(-5).sort()).toEqual([BWC, VN.c2, VN.c3, VN.c4, VN.c5].sort());
  });

  it('with no qualifying card all 5 go to the bottom in any order', () => {
    const g = game([VN.c2, VN.c3, VN.c4, VN.c5, S4.otherEvent]);
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([]);
      chooseNone(g);
    }
    orderAny(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)[0]).toBe(SIXTH);
  });

  it('the added card is revealed to the opponent', () => {
    const g = game([VN.c2, BWC, VN.c3, VN.c4, VN.c5]);
    choose(g, [at(g, 'p1', 'deck', BWC)]);
    orderAny(g);
    expect(revealedTo(g, 'p2')).toContain(BWC);
  });

  it('costs 1 DON!!, goes to the trash and play returns to the Main Phase', () => {
    const g = game([VN.c2, BWC, VN.c3, VN.c4, VN.c5]);
    choose(g, [at(g, 'p1', 'deck', BWC)]);
    orderAny(g);
    expect(restedDon(g, 'p1')).toBe(1);
    expect(trash(g)).toEqual([E]);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('is a [Main] Event: it cannot be used as a [Counter]', () => {
    const g = pos({ hand: [E] }, { characters: [VN.c4] }, 'p2');
    toCounterStep(g, VN.c4);
    expect(canCounterWith(g, at(g, 'p1', 'hand', E))).toBe(false);
  });
});
