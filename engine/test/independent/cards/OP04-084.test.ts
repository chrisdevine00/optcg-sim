/**
 * OP04-084 Stussy (Black Character, cost 2, 3000, no Counter, {CP0}).
 * "[On Play] Look at 3 cards from the top of your deck and play up to 1 Character card with a type
 *  including "CP" other than [Stussy] and a cost of 2 or less. Then, trash the rest."
 * Scenery: OP03-084 Jerry (CP6, cost 2), OP03-087 Nero (CP9, cost 3), OP01-012 Sai (cost 2, no CP),
 * ST05-007 Gordon (filler).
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

const ME = 'OP04-084';

function start(top: string[], p1: object = {}) {
  const g = mine({ hand: [ME], deck: [...top, ...Array(12).fill(V.gordon)], ...p1 });
  play(g, g.find('p1', 'hand', ME));
  return g;
}

describe('OP04-084 Stussy: [On Play] look at 3, play a CP Character (cost 2 or less, not Stussy), trash the rest', () => {
  it('offers only a "CP" Character with cost 2 or less: Jerry yes; Nero (cost 3), Sai (no CP) no', () => {
    const g = start([X.jerry, X.nero, V.c2]);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([X.jerry]);
  });

  it('plays the chosen card onto the field active, and trashes the other 2 looked-at cards', () => {
    const g = start([X.jerry, X.nero, V.c2]);
    choose(g, [g.find('p1', 'deck', X.jerry)]);
    expect(chars(g).sort()).toEqual([ME, X.jerry].sort());
    expect(g.card(g.find('p1', 'characters', X.jerry)).rested).toBe(false);
    expect(trash(g).sort()).toEqual([X.nero, V.c2].sort());
  });

  it('only the top 3 cards are looked at: a CP card in 4th place is not offered and stays in the deck', () => {
    const g = start([V.c2, V.c3, V.c4, X.jerry]);
    if (kind(g) === 'choose') drive(g, 'p1');
    expect(chars(g)).toEqual([ME]);
    expect(trash(g).sort()).toEqual([V.c2, V.c3, V.c4].sort());
    expect(deck(g)).toHaveLength(13);
    expect(deck(g)[0]).toBe(X.jerry);
  });

  it('"other than [Stussy]": another Stussy is not offered', () => {
    const g = start([ME, X.jerry, V.c2]);
    expect(offeredCards(g)).toEqual([X.jerry]);
  });

  it('with only a Stussy among the top 3, nothing can be played and all 3 are trashed', () => {
    const g = start([ME, V.c2, V.c3]);
    if (kind(g) === 'choose') drive(g, 'p1');
    expect(chars(g)).toEqual([ME]);
    expect(trash(g)).toHaveLength(3);
  });

  it('"up to 1": may play nothing; all 3 looked-at cards are trashed', () => {
    const g = start([X.jerry, X.nero, V.c2]);
    chooseNone(g);
    expect(chars(g)).toEqual([ME]);
    expect(sorted(trash(g))).toEqual(sorted([X.jerry, X.nero, V.c2]));
    expect(deck(g)).toHaveLength(12);
  });

  it("the played card is free (only Stussy's own cost 2 is paid)", () => {
    const g = start([X.jerry, V.c1, V.c2]);
    choose(g, [g.find('p1', 'deck', X.jerry)]);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
  });

  it('nothing goes to hand: the hand stays empty', () => {
    const g = start([X.jerry, V.c1, V.c2]);
    choose(g, [g.find('p1', 'deck', X.jerry)]);
    expect(hand(g)).toEqual([]);
  });

  it('with a full Character area (4 others + Stussy), playing the CP Character forces a trash of one Character', () => {
    const g = start([X.jerry, V.c1, V.c2], { characters: [V.c3, V.c4, V.c5, V.c6] });
    drive(g, 'p1', {
      want: [g.find('p1', 'deck', X.jerry), g.find('p1', 'characters', V.c3)],
    });
    expect(chars(g)).toContain(X.jerry);
    expect(chars(g)).toHaveLength(5);
  });
});
