/**
 * OP04-092 Rebecca (Black Character, cost 1, 2000, Counter +1000, {Dressrosa}).
 * "[On Play] Look at 3 cards from the top of your deck; reveal up to 1 [Dressrosa] type card other than
 *  [Rebecca] and add it to your hand. Then, trash the rest."
 * Scenery: OP01-076 Bellamy (Dressrosa), OP10-054 Blue Gilly (Dressrosa), OP04-096 Corrida Coliseum
 * (Dressrosa Stage), OP01-012 Sai / OP01-023 Marco (not Dressrosa).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  choose,
  chooseNone,
  deck,
  drive,
  hand,
  kind,
  mine,
  offeredCards,
  sorted,
  trash,
  V,
  X,
} from './helpers-op04-ind-g4.ts';

const ME = 'OP04-092';

function start(top: string[], p1: object = {}) {
  const g = mine({ hand: [ME], deck: [...top, ...Array(12).fill(V.gordon)], ...p1 });
  play(g, g.find('p1', 'hand', ME));
  return g;
}

describe('OP04-092 Rebecca: [On Play] look at 3, add a [Dressrosa] card (not Rebecca) to hand, trash the rest', () => {
  it('offers only {Dressrosa} cards: Bellamy and Gilly yes; Marco (no) not', () => {
    const g = start([X.bellamy, V.c3, X.gilly]);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual(sorted([X.bellamy, X.gilly]));
  });

  it('adds the chosen card to my hand and trashes the other 2', () => {
    const g = start([X.bellamy, V.c3, X.gilly]);
    choose(g, [g.find('p1', 'deck', X.gilly)]);
    expect(hand(g)).toEqual([X.gilly]);
    expect(sorted(trash(g))).toEqual(sorted([X.bellamy, V.c3]));
    expect(deck(g)).toHaveLength(12);
  });

  it('"other than [Rebecca]": another Rebecca (Dressrosa) is not offered', () => {
    const g = start([ME, X.bellamy, V.c3]);
    expect(offeredCards(g)).toEqual([X.bellamy]);
  });

  it('any card type counts: a {Dressrosa} Stage (Corrida Coliseum) is offered', () => {
    const g = start([X.coliseum, V.c3, V.c4]);
    expect(offeredCards(g)).toEqual([X.coliseum]);
  });

  it('only the top 3 cards are looked at: a Dressrosa card in 4th place stays in the deck', () => {
    const g = start([V.c2, V.c3, V.c4, X.bellamy]);
    if (kind(g) === 'choose') drive(g, 'p1');
    expect(hand(g)).toEqual([]);
    expect(deck(g)[0]).toBe(X.bellamy);
    expect(trash(g)).toHaveLength(3);
  });

  it('"up to 1": may take nothing; all 3 are trashed', () => {
    const g = start([X.bellamy, V.c3, X.gilly]);
    chooseNone(g);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toHaveLength(3);
    expect(deck(g)).toHaveLength(12);
  });

  it('"up to 1": only one card is added even with two candidates', () => {
    const g = start([X.bellamy, V.c3, X.gilly]);
    drive(g, 'p1', { want: [g.find('p1', 'deck', X.bellamy), g.find('p1', 'deck', X.gilly)] });
    expect(hand(g)).toHaveLength(1);
  });

  it('with no {Dressrosa} card in the top 3, all 3 are trashed and the hand is empty', () => {
    const g = start([V.c2, V.c3, V.c4]);
    if (kind(g) === 'choose') drive(g, 'p1');
    expect(hand(g)).toEqual([]);
    expect(trash(g).sort()).toEqual([V.c2, V.c3, V.c4].sort());
  });

  it('Rebecca stays on the field; the rest of the deck is untouched', () => {
    const g = start([X.bellamy, V.c3, X.gilly]);
    choose(g, [g.find('p1', 'deck', X.bellamy)]);
    expect(chars(g)).toEqual([ME]);
    expect(deck(g).every((c) => c === V.gordon)).toBe(true);
  });
});
