/**
 * OP03-089 Brannew (Black Character, cost 2, 3000, Counter +1000, {Navy}).
 * "[On Play] Look at 3 cards from the top of your deck; reveal up to 1 [Navy] type card other than
 * [Brannew] and add it to your hand. Then, trash the rest."
 * Q&A (QA-OP03): a card with the {Former Navy} or {Neo Navy} type cannot be added (not a [Navy] type).
 * Scenery: Komille OP02-097 {Navy} cost 1, Fullbody ST06-009 {Navy}, Jerry OP03-084 {CP6},
 * Gasparde OP06-005 {FILM}{Former Navy}, Bins OP11-011 {FILM}{Neo Navy}, Jaguar OP02-109 {Giant}{Navy}.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  deck,
  deckOf,
  drive,
  hand,
  kind,
  mine,
  offeredCards,
  SC3,
  sorted,
  trash,
  V,
} from './helpers-op03-ind-g4.ts';

const BRANNEW = 'OP03-089';
const KOMILLE = 'OP02-097';
const JAGUAR = 'OP02-109';
const FORMER = 'OP06-005';
const NEO = 'OP11-011';

function game(top: string[], p1: object = {}) {
  const g = mine({ hand: [BRANNEW], deck: deckOf(top), ...p1 });
  play(g, g.find('p1', 'hand', BRANNEW));
  return g;
}

describe('OP03-089 Brannew: [On Play] look at 3, add up to 1 [Navy] card other than Brannew, trash the rest', () => {
  it('offers only {Navy} cards (CP and unrelated cards are not offered)', () => {
    const g = game([KOMILLE, SC3.jerry2, V.c1]);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([KOMILLE]);
  });

  it('adds the chosen {Navy} card to my hand and trashes the other 2', () => {
    const g = game([KOMILLE, SC3.jerry2, V.c1]);
    drive(g, 'p1', { want: [g.find('p1', 'deck', KOMILLE)] });
    expect(hand(g)).toEqual([KOMILLE]);
    expect(sorted(trash(g))).toEqual(sorted([SC3.jerry2, V.c1]));
  });

  it('QA-OP03: a {Former Navy} card and a {Neo Navy} card cannot be added', () => {
    const g = game([FORMER, NEO, V.c1]);
    expect(offeredCards(g)).toEqual([]);
    drive(g, 'p1');
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toHaveLength(3);
  });

  it('[Brannew] himself ({Navy}) is not offered', () => {
    const g = game([BRANNEW, V.c1, V.c2]);
    expect(offeredCards(g)).toEqual([]);
  });

  it('a card with {Navy} among several types (Jaguar {Giant}{Navy}) is offered', () => {
    const g = game([JAGUAR, V.c1, V.c2]);
    expect(offeredCards(g)).toEqual([JAGUAR]);
  });

  it('"up to 1": choosing nothing trashes all 3 cards', () => {
    const g = game([KOMILLE, SC3.fullbody2, V.c1]);
    drive(g, 'p1');
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toHaveLength(3);
  });

  it('only 1 card is added even with 2 {Navy} cards in the top 3', () => {
    const g = game([KOMILLE, SC3.fullbody2, V.c1]);
    drive(g, 'p1', {
      want: [g.find('p1', 'deck', KOMILLE), g.find('p1', 'deck', SC3.fullbody2)],
    });
    expect(hand(g)).toHaveLength(1);
    expect(trash(g)).toHaveLength(2);
  });

  it('the deck below the top 3 is untouched', () => {
    const g = game([KOMILLE, V.c1, V.c2, SC3.jerry2]);
    drive(g, 'p1', { want: [g.find('p1', 'deck', KOMILLE)] });
    expect(deck(g)[0]).toBe(SC3.jerry2);
  });

  it('there is no Leader condition: a Leader that is not {Navy} still gets the effect', () => {
    const g = game([KOMILLE, V.c1, V.c2]);
    expect(kind(g)).toBe('choose');
  });
});
