/**
 * OP03-086 Spandam (Black Character, cost 1, 2000, Counter +1000, {CP9}).
 * "[On Play] If your Leader's type include "CP", look at 3 cards from the top of your deck; reveal up
 * to 1 card with a type including "CP" other than [Spandam] and add it to your hand. Then, trash the rest."
 * Leaders: OP07-079 Rob Lucci {CP0} (CP), ST04-001 Kaido (not CP).
 * Scenery: Kumadori OP03-082 {CP9}, Jerry OP03-084 {CP6}, Law OP04-087 (not CP), Spandam itself.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  deck,
  deckOf,
  drive,
  hand,
  kind,
  LD3,
  mine,
  offeredCards,
  SC3,
  sorted,
  trash,
  V,
} from './helpers-op03-ind-g4.ts';

const SPANDAM = 'OP03-086';

function game(top: string[], leader: string = LD3.cp0) {
  const g = mine({ hand: [SPANDAM], deck: deckOf(top) }, {}, leader);
  play(g, g.find('p1', 'hand', SPANDAM));
  return g;
}

describe('OP03-086 Spandam: [On Play] CP Leader: look at 3, add 1 {CP} card (not Spandam), trash the rest', () => {
  it('offers only {CP} cards other than Spandam from the top 3', () => {
    const g = game([SC3.kumadori4, SC3.law5, SPANDAM]);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([SC3.kumadori4]);
  });

  it('adds the chosen card to my hand and trashes the other 2 of the 3', () => {
    const g = game([SC3.kumadori4, SC3.law5, SPANDAM]);
    drive(g, 'p1', { want: [g.find('p1', 'deck', SC3.kumadori4)] });
    expect(hand(g)).toEqual([SC3.kumadori4]);
    expect(sorted(trash(g))).toEqual(sorted([SC3.law5, SPANDAM]));
  });

  it('the cards below the top 3 stay in the deck', () => {
    const g = game([SC3.kumadori4, SC3.law5, SPANDAM, SC3.jerry2]);
    drive(g, 'p1', { want: [g.find('p1', 'deck', SC3.kumadori4)] });
    expect(deck(g)[0]).toBe(SC3.jerry2);
  });

  it('a Leader whose type does not include "CP" (Kaido): the effect does nothing', () => {
    const g = game([SC3.kumadori4, SC3.law5, SPANDAM], LD3.kaido);
    drive(g, 'p1');
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toEqual([]);
    expect(deck(g)[0]).toBe(SC3.kumadori4);
  });

  it('"up to 1": choosing nothing trashes all 3 cards', () => {
    const g = game([SC3.kumadori4, SC3.jerry2, SC3.law5]);
    drive(g, 'p1');
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toHaveLength(3);
  });

  it('only 1 card is added even when 2 {CP} cards are among the 3', () => {
    const g = game([SC3.kumadori4, SC3.jerry2, V.c1]);
    drive(g, 'p1', {
      want: [g.find('p1', 'deck', SC3.jerry2), g.find('p1', 'deck', SC3.kumadori4)],
    });
    expect(hand(g)).toHaveLength(1);
    expect(trash(g)).toHaveLength(2);
  });

  it('[Spandam] itself is not offered even though it is {CP9}', () => {
    const g = game([SPANDAM, SC3.law5, V.c1]);
    expect(offeredCards(g)).toEqual([]);
    drive(g, 'p1');
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toHaveLength(3);
  });

  it('a card without "CP" in its type (Law, Navy Fullbody) is not offered', () => {
    const g = game([SC3.law5, SC3.fullbody2, SC3.jerry2]);
    expect(offeredCards(g)).toEqual([SC3.jerry2]);
  });

  it('a {CP6} card counts as a type including "CP"', () => {
    const g = game([SC3.jerry2, V.c1, V.c2]);
    drive(g, 'p1', { want: [g.find('p1', 'deck', SC3.jerry2)] });
    expect(hand(g)).toEqual([SC3.jerry2]);
  });
});
