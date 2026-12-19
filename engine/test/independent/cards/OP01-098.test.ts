/**
 * OP01-098 Kurozumi Orochi (Purple Character, cost 1, 2000, Counter +2000, {Land of Wano}/{Kurozumi Clan}).
 * Card text: "[On Play] Reveal up to 1 [Artificial Devil Fruit SMILE] from your deck and add it to your
 * hand. Then, shuffle your deck."
 * Hidden information: the revealed card is shown to both players; the rest of the deck stays hidden.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  choose,
  chooseNone,
  deck,
  hand,
  kind,
  offered,
  pos,
  playFromHand,
  revealedTo,
  S3,
  seenBy,
  sorted,
  VN,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-098';
const SM = S3.smileEvent;
const shuffles = (g: ReturnType<typeof pos>) => g.eventsOfType('Shuffled').length;

describe('OP01-098 Kurozumi Orochi', () => {
  it('adds the chosen [Artificial Devil Fruit SMILE] from the deck to the hand', () => {
    const g = pos({ hand: [U], deck: [VN.c1, SM, VN.c2, VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'deck', SM)]);
    expect(hand(g)).toEqual([SM]);
    expect(sorted(deck(g))).toEqual(sorted([VN.c1, VN.c2, VN.c3]));
  });

  it('only [Artificial Devil Fruit SMILE] is offered: other cards (even other {SMILE} cards) are not', () => {
    const g = pos({ hand: [U], deck: [VN.c1, SM, 'OP01-105', VN.c2] });
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([SM]);
  });

  it('the revealed card is shown to both players', () => {
    const g = pos({ hand: [U], deck: [VN.c1, SM, VN.c2] });
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'deck', SM)]);
    expect(revealedTo(g, 'p1')).toContain(SM);
    expect(revealedTo(g, 'p2')).toContain(SM);
  });

  it('the rest of the deck is not revealed to the opponent', () => {
    const g = pos({ hand: [U], deck: [VN.c1, SM, VN.c2, VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'deck', SM)]);
    const shown = revealedTo(g, 'p2').filter((c) => c !== U);
    expect(shown).toEqual([SM]);
    expect(seenBy(g, 'p2', 'p1', 'deck').every((c) => c === null)).toBe(true);
    expect(seenBy(g, 'p2', 'p1', 'hand').every((c) => c === null)).toBe(true);
  });

  it('shuffles the deck after adding the card', () => {
    const g = pos({ hand: [U], deck: [VN.c1, SM, VN.c2, VN.c3] });
    playFromHand(g, U);
    expect(shuffles(g)).toBe(0);
    choose(g, [at(g, 'p1', 'deck', SM)]);
    expect(shuffles(g)).toBe(1);
  });

  it('"up to 1": may add nothing; the deck is still shuffled', () => {
    const g = pos({ hand: [U], deck: [VN.c1, SM, VN.c2] });
    playFromHand(g, U);
    chooseNone(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(3);
    expect(shuffles(g)).toBe(1);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('with no [Artificial Devil Fruit SMILE] in the deck nothing is added, and the deck is still shuffled', () => {
    const g = pos({ hand: [U], deck: [VN.c1, VN.c2, VN.c3] });
    playFromHand(g, U);
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([]);
      chooseNone(g);
    }
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(3);
    expect(shuffles(g)).toBe(1);
  });

  it('"up to 1": with two copies in the deck only one is added', () => {
    const g = pos({ hand: [U], deck: [SM, VN.c1, SM] });
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'deck', SM)]);
    expect(hand(g)).toEqual([SM]);
    expect(deck(g).filter((c) => c === SM)).toHaveLength(1);
  });

  it('the opponent’s deck and hand are untouched', () => {
    const g = pos({ hand: [U], deck: [SM, VN.c1] }, { hand: [VN.c3], deck: [SM, VN.c2] });
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'deck', SM)]);
    expect(hand(g, 'p2')).toEqual([VN.c3]);
    expect(deck(g, 'p2')).toHaveLength(2);
    expect(shuffles(g)).toBe(1);
  });
});
