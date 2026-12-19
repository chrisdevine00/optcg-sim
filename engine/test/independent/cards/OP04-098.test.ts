/**
 * OP04-098 Toko (Yellow Character, cost 2, 0 power, Counter +1000, {Land of Wano}, <Wisdom>).
 * "[On Play] You may trash 2 [Land of Wano] type cards from your hand: If you have 1 or less Life
 * cards, add 1 card from the top of your deck to the top of your Life cards."
 * No official Q&A names this card. Scenery: Momonosuke ST09-006 and Luffy ST09-011 ({Land of
 * Wano}), Marco OP01-023 (not Wano), Gun Modoki OP04-115 (a {Land of Wano} Event).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  choose,
  deck,
  hand,
  kind,
  lifeCards,
  mine,
  no,
  payWith,
  reachablePickSets,
  trash,
  V,
  yes,
} from './helpers-op04-ind-g5.ts';

const TOKO = 'OP04-098';
const TOP = V.c7; // a recognisable top-of-deck card
const DECK = [TOP, ...Array<string>(14).fill(V.gordon)];

function setup(handCards: string[], life: string[]) {
  const g = mine({ hand: [TOKO, ...handCards], life, deck: DECK });
  play(g, g.find('p1', 'hand', TOKO));
  return g;
}

describe('OP04-098 Toko: [On Play] trash 2 {Land of Wano} from hand: at 1 or less Life, add the top deck card to Life', () => {
  it('1 Life: pay 2 Wano cards, the top card of the deck becomes the top Life card', () => {
    const g = setup([V.wano2, V.wano3], [V.c1]);
    yes(g);
    payWith(g, [g.find('p1', 'hand', V.wano2), g.find('p1', 'hand', V.wano3)]);
    expect(trash(g).sort()).toEqual([V.wano2, V.wano3].sort());
    expect(lifeCards(g)).toEqual([TOP, V.c1]);
    expect(deck(g)).toHaveLength(14);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(false);
    expect(kind(g)).toBe('main');
  });

  it('0 Life also counts as "1 or less"', () => {
    const g = setup([V.wano2, V.wano3], []);
    yes(g);
    payWith(g, [g.find('p1', 'hand', V.wano2), g.find('p1', 'hand', V.wano3)]);
    expect(lifeCards(g)).toEqual([TOP]);
  });

  it('2 Life: the cost may be paid, but no Life card is added', () => {
    const g = setup([V.wano2, V.wano3], [V.c1, V.c2]);
    yes(g);
    payWith(g, [g.find('p1', 'hand', V.wano2), g.find('p1', 'hand', V.wano3)]);
    expect(trash(g)).toHaveLength(2);
    expect(lifeCards(g)).toEqual([V.c1, V.c2]);
    expect(deck(g)).toHaveLength(15);
  });

  it('"you may": declining trashes nothing and adds nothing', () => {
    const g = setup([V.wano2, V.wano3], [V.c1]);
    no(g);
    expect(hand(g).sort()).toEqual([V.wano2, V.wano3].sort());
    expect(trash(g)).toEqual([]);
    expect(lifeCards(g)).toEqual([V.c1]);
    expect(chars(g)).toEqual([TOKO]);
  });

  it('only {Land of Wano} cards can pay: Marco in hand is not offered', () => {
    const g = setup([V.wano2, V.wano3, V.c3], [V.c1]);
    yes(g);
    expect(kind(g)).toBe('choose');
    expect([...reachablePickSets(g)]).toEqual([[V.wano2, V.wano3].sort().join('+')]);
  });

  it('a {Land of Wano} Event counts as a {Land of Wano} card', () => {
    const g = setup(['OP04-115', V.wano3], [V.c1]);
    yes(g);
    expect([...reachablePickSets(g)]).toEqual([['OP04-115', V.wano3].sort().join('+')]);
    payWith(g, [g.find('p1', 'hand', 'OP04-115'), g.find('p1', 'hand', V.wano3)]);
    expect(trash(g).sort()).toEqual(['OP04-115', V.wano3].sort());
    expect(lifeCards(g)).toEqual([TOP, V.c1]);
  });

  it('only 1 Wano card in hand: the cost of 2 cannot be paid and nothing happens', () => {
    const g = setup([V.wano2, V.c3], [V.c1]);
    // Whatever is asked, the effect cannot be used.
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    no(g);
    expect(trash(g)).toEqual([]);
    expect(lifeCards(g)).toEqual([V.c1]);
    expect(hand(g).sort()).toEqual([V.wano2, V.c3].sort());
  });

  it('exactly 2 cards are trashed, even with 3 Wano cards in hand', () => {
    const g = setup([V.wano1, V.wano2, V.wano3], [V.c1]);
    yes(g);
    payWith(g, [g.find('p1', 'hand', V.wano1), g.find('p1', 'hand', V.wano3)]);
    expect(trash(g).sort()).toEqual([V.wano1, V.wano3].sort());
    expect(hand(g)).toEqual([V.wano2]);
    expect(lifeCards(g)).toEqual([TOP, V.c1]);
  });

  it('Toko itself is not in hand any more, so it cannot pay its own cost', () => {
    const g = setup([V.wano2], [V.c1]);
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    no(g);
    expect(chars(g)).toEqual([TOKO]);
    expect(hand(g)).toEqual([V.wano2]);
  });

  it('the cost pick can choose which two of the Wano cards are trashed', () => {
    const g = setup([V.wano1, V.wano2, V.wano3], [V.c1]);
    yes(g);
    choose(g, [g.find('p1', 'hand', V.wano1), g.find('p1', 'hand', V.wano2)]);
    expect(hand(g)).toEqual([V.wano3]);
  });
});
