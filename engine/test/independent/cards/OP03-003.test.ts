/**
 * OP03-003 Izo (Character, Red, cost 1, 2000, Counter +1000, {Land of Wano}/{Whitebeard Pirates}).
 * "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 card with a type including
 * "Whitebeard Pirates" other than [Izo] and add it to your hand. Then, place the rest at the bottom
 * of your deck in any order."
 * Scenery: OP02-006 Kingdew and OP02-007 Thatch ({Whitebeard Pirates}), EB01-005 Doma ({Whitebeard
 * Pirates Allies}: its type includes the words), OP03-003 Izo itself, vanilla fillers.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  anyOrder,
  choose,
  chooseNone,
  choices,
  deckOf,
  hand,
  kind,
  myTurn,
  play,
  SC,
  side,
} from './helpers-op03-ind-g1.ts';

const IZO = 'OP03-003';
const KINGDEW = 'OP02-006';
const THATCH = 'OP02-007';
const DOMA = 'EB01-005';
const FORMER = 'OP01-023'; // Marco, {Former Whitebeard Pirates}
// Fillers whose types do not include the words: Sunny-Kun, Sai, Hajrudin, Shiki, Karoo, Vivi.
const [F1, F2, F3, F4, F5, F6] = [SC.c1, SC.c2, SC.c4, SC.c8, SC.karoo, SC.alaC2] as [
  string,
  string,
  string,
  string,
  string,
  string,
];

function game(deck: string[], p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.c1, { hand: [IZO], deck, costArea: { active: 1, rested: 0 }, ...p1 }),
    side(SC.croc, SC.mohji),
  );
  play(g, g.find('p1', 'hand', IZO));
  return g;
}

describe('OP03-003 Izo: [On Play] look at 5, add up to 1 {Whitebeard Pirates} (not Izo) to hand, rest to the bottom', () => {
  it('happy path: Kingdew in the top 5 is added to hand', () => {
    const g = game([F1, KINGDEW, F2, F3, F4, F5]);
    choose(g, [g.find('p1', 'deck', KINGDEW)]);
    anyOrder(g);
    expect(hand(g, 'p1')).toEqual([KINGDEW]);
    expect(kind(g)).toBe('main');
  });

  it('only the top 5 are looked at: a {Whitebeard Pirates} card in 6th place is not offered', () => {
    const g = game([F1, F2, F3, F4, F5, KINGDEW]);
    expect(choices(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    anyOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('another [Izo] is not offered ("other than [Izo]")', () => {
    const g = game([IZO, KINGDEW, F2, F3, F4, F5]);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([KINGDEW]);
    chooseNone(g);
    anyOrder(g);
  });

  it('a card whose type only includes the words ({Whitebeard Pirates Allies}) is offered', () => {
    const g = game([DOMA, F2, F3, F4, F5, F6]);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([DOMA]);
    choose(g, [g.find('p1', 'deck', DOMA)]);
    anyOrder(g);
    expect(hand(g, 'p1')).toEqual([DOMA]);
  });

  it('a {Former Whitebeard Pirates} card (Marco) also has a type including the words and is offered', () => {
    const g = game([FORMER, F1, F2, F3, F4, F5]);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([FORMER]);
    chooseNone(g);
    anyOrder(g);
  });

  it('non-{Whitebeard Pirates} cards are not offered', () => {
    const g = game([F1, F2, F3, F4, F5, F6]);
    expect(choices(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    anyOrder(g);
  });

  it('"up to 1": only one is added when two qualify', () => {
    const g = game([KINGDEW, THATCH, F2, F3, F4, F5]);
    expect(choices(g)).toHaveLength(2);
    choose(g, [g.find('p1', 'deck', THATCH)]);
    anyOrder(g);
    expect(hand(g, 'p1')).toEqual([THATCH]);
  });

  it('"up to 1": adding none is allowed and all 5 go to the bottom', () => {
    const g = game([KINGDEW, F2, F3, F4, F5, F6]);
    chooseNone(g);
    anyOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(deckOf(g, 'p1')).toHaveLength(6);
    expect(deckOf(g, 'p1')[0]).toBe(F6); // the 6th card is now on top; the five looked at went below
    expect(deckOf(g, 'p1')).toContain(KINGDEW);
  });

  it('the rest go to the bottom: the unseen 6th card becomes the top of the deck', () => {
    const g = game([F1, KINGDEW, F2, F3, F4, F5]);
    choose(g, [g.find('p1', 'deck', KINGDEW)]);
    anyOrder(g);
    const d = deckOf(g, 'p1');
    expect(d).toHaveLength(5);
    expect(d[0]).toBe(F5);
    expect(d.slice(1).sort()).toEqual([F1, F2, F3, F4].sort());
  });

  it('with a deck of fewer than 5 cards it looks at what there is', () => {
    const g = game([KINGDEW, F1]);
    choose(g, [g.find('p1', 'deck', KINGDEW)]);
    anyOrder(g);
    expect(hand(g, 'p1')).toEqual([KINGDEW]);
    expect(deckOf(g, 'p1')).toEqual([F1]);
  });
});
