/**
 * OP03-030 Nami (Green Character, cost 2, 2000, Counter +1000, {Arlong Pirates}/{East Blue}).
 * "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 green [East Blue] type card
 * other than [Nami] and add it to your hand. Then, place the rest at the bottom of your deck in
 * any order."
 * "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  charsOf,
  choose,
  chooseNone,
  deckOf,
  donOf,
  EB,
  handOf,
  kind,
  offeredCards,
  OPP,
  orderAll,
  p2Swing,
  passBlock,
  playFromHand,
  pos,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-030';
const GIN = 'OP03-024'; // Green, {Krieg Pirates}/{East Blue}
const BAG = 'OP03-036'; // Green Event, {East Blue}/{Black Cat Pirates}
const GENZO = EB.c2; // Blue, {East Blue}
const WIRE = 'OP01-053'; // Green, {Kid Pirates}: not East Blue

function game(deck: string[], p1: object = {}) {
  const g = pos({ hand: [X], deck, ...p1 }, {});
  playFromHand(g, X);
  return g;
}

describe('OP03-030 Nami', () => {
  it('adds a green {East Blue} card from the top 5 to hand; the other 4 go to the bottom; costs 2', () => {
    const g = game([OPP.c1, EB.c1, OPP.c2, OPP.c3, OPP.c4, OPP.c5, OPP.c6]);
    expect(offeredCards(g)).toEqual([EB.c1]);
    choose(g, [at(g, 'p1', 'deck', EB.c1)]);
    orderAll(g);
    expect(handOf(g)).toEqual([EB.c1]);
    const d = deckOf(g);
    expect(d).toHaveLength(6);
    expect(d.slice(0, 2)).toEqual([OPP.c5, OPP.c6]);
    expect(d.slice(2).sort()).toEqual([OPP.c1, OPP.c2, OPP.c3, OPP.c4].sort());
    expect(donOf(g, 'p1')).toEqual({ active: 8, rested: 2 });
  });

  it('a blue {East Blue} card is not offered (it must be green)', () => {
    const g = game([GENZO, EB.c1, OPP.c1, OPP.c2, OPP.c3, OPP.c4]);
    expect(offeredCards(g)).toEqual([EB.c1]);
    chooseNone(g);
  });

  it('a green card without {East Blue} is not offered', () => {
    const g = game([WIRE, GIN, OPP.c1, OPP.c2, OPP.c3, OPP.c4]);
    expect(offeredCards(g)).toEqual([GIN]);
    chooseNone(g);
  });

  it('"other than [Nami]": another copy of Nami is not offered', () => {
    const g = game([X, EB.c1, OPP.c1, OPP.c2, OPP.c3, OPP.c4]);
    expect(offeredCards(g)).toEqual([EB.c1]);
    chooseNone(g);
  });

  it('any card type counts: a green {East Blue} Event is offered', () => {
    const g = game([BAG, OPP.c1, OPP.c2, OPP.c3, OPP.c4, OPP.c5]);
    expect(offeredCards(g)).toEqual([BAG]);
    choose(g, [at(g, 'p1', 'deck', BAG)]);
    orderAll(g);
    expect(handOf(g)).toEqual([BAG]);
  });

  it('"up to 1": takes only one of two matches', () => {
    const g = game([EB.c1, GIN, OPP.c1, OPP.c2, OPP.c3, OPP.c4]);
    choose(g, [at(g, 'p1', 'deck', GIN)]);
    orderAll(g);
    expect(handOf(g)).toEqual([GIN]);
    expect(deckOf(g)).toHaveLength(5);
  });

  it('"up to 1": may take nothing; all 5 go to the bottom', () => {
    const g = game([EB.c1, OPP.c1, OPP.c2, OPP.c3, OPP.c4, OPP.c5]);
    chooseNone(g);
    orderAll(g);
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)).toHaveLength(6);
    expect(deckOf(g)[0]).toBe(OPP.c5);
  });

  it('only the top 5 are looked at: a match in 6th place is not offered', () => {
    const g = game([OPP.c1, OPP.c2, OPP.c3, OPP.c4, OPP.c5, EB.c1]);
    if (kind(g) === 'choose') {
      expect(offeredCards(g)).not.toContain(EB.c1);
      chooseNone(g);
    }
    orderAll(g);
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)[0]).toBe(EB.c1);
  });

  it('[Trigger]: Play this card, then its [On Play] searches', () => {
    const g = pos(
      { life: [X, OPP.c1, OPP.c1], deck: [OPP.c1, GIN, OPP.c2, OPP.c3, OPP.c4, OPP.c5] },
      { characters: [OPP.c5] },
      'p2',
    );
    p2Swing(g, OPP.c5);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(charsOf(g, 'p1')).toEqual([X]);
    expect(offeredCards(g)).toEqual([GIN]);
    choose(g, [at(g, 'p1', 'deck', GIN)]);
    orderAll(g);
    expect(handOf(g)).toEqual([GIN]);
  });
});
