/**
 * OP03-112 Charlotte Pudding (Yellow Character, cost 1, 2000, Counter +1000, <Wisdom>, {Big Mom Pirates}).
 * "[On Play] Look at 4 cards from the top of your deck; reveal up to 1 [Sanji] or {Big Mom Pirates}
 *  type card other than [Charlotte Pudding] and add it to your hand. Then, place the rest at the
 *  bottom of your deck in any order."
 * Official Q&A: a [Sanji] without the {Big Mom Pirates} type may be added (OP03-112).
 * Scenery: OP04-007 Sanji (named [Sanji], no BMP), OP08-065 Smoothie ({Big Mom Pirates}, cost 7),
 * OP03-112 itself (another Charlotte Pudding), V.c2..c5 (Red, no BMP).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import type { TestGame } from '../../fixtures/index.ts';
import {
  branch,
  choices,
  chooseNone,
  deck,
  drive,
  hand,
  mine,
  offeredCards,
  outcomes,
  V,
} from './helpers-op03-ind-g5.ts';
import { choose } from './kit.ts';

const PUD = 'OP03-112';
const SANJI = V.sanji;
const BMP = V.bmp7;
const FIFTH = 'OP03-107'; // a {Big Mom Pirates} card in 5th place: never looked at

function game(top4: string[] = [SANJI, BMP, V.c2, V.c3]) {
  return mine({ hand: [PUD], deck: [...top4, FIFTH, ...Array(10).fill(V.gordon)] });
}
function cast(top4?: string[]) {
  const g = game(top4);
  play(g, g.find('p1', 'hand', PUD));
  return g;
}

describe('OP03-112 Charlotte Pudding: [On Play] look at 4, add a [Sanji] or Big Mom Pirates card, rest to the bottom', () => {
  it('offers [Sanji] and {Big Mom Pirates} cards only', () => {
    const g = cast();
    expect(offeredCards(g)).toEqual([BMP, SANJI].sort());
  });

  it('Q&A: a [Sanji] without the {Big Mom Pirates} type may be added to the hand', () => {
    const g = cast();
    choose(g, [g.find('p1', 'deck', SANJI)]);
    drive(g, 'p1');
    expect(hand(g)).toEqual([SANJI]);
  });

  it('a {Big Mom Pirates} card may be added to the hand', () => {
    const g = cast();
    choose(g, [g.find('p1', 'deck', BMP)]);
    drive(g, 'p1');
    expect(hand(g)).toEqual([BMP]);
  });

  it('another [Charlotte Pudding] is not offered, even though it is {Big Mom Pirates}', () => {
    const g = cast([PUD, SANJI, V.c2, V.c3]);
    expect(offeredCards(g)).toEqual([SANJI]);
  });

  it('only the top 4 cards are looked at: a Big Mom Pirates card in 5th place is not offered', () => {
    const g = cast();
    expect(choices(g).map((i) => g.card(i).card)).not.toContain(FIFTH);
  });

  it('"up to 1": may add nothing; the hand stays empty', () => {
    const g = cast();
    chooseNone(g);
    drive(g, 'p1');
    expect(hand(g)).toEqual([]);
  });

  it('the rest of the looked-at cards go to the bottom: deck keeps its size minus the card taken', () => {
    const g = cast();
    choose(g, [g.find('p1', 'deck', SANJI)]);
    drive(g, 'p1');
    expect(deck(g)).toHaveLength(14);
    expect(deck(g)[0]).toBe(FIFTH);
    expect(deck(g).slice(-3).sort()).toEqual([BMP, V.c2, V.c3].sort());
  });

  it('taking nothing puts all 4 looked-at cards at the bottom', () => {
    const g = cast();
    chooseNone(g);
    drive(g, 'p1');
    expect(deck(g)).toHaveLength(15);
    expect(deck(g)[0]).toBe(FIFTH);
    expect(deck(g).slice(-4).sort()).toEqual([SANJI, BMP, V.c2, V.c3].sort());
  });

  it('"in any order": more than one resulting order of the bottom cards is reachable', () => {
    const g = cast();
    choose(g, [g.find('p1', 'deck', SANJI)]);
    const fp = (x: TestGame) => deck(x).slice(-3).join(',');
    const seen = outcomes(branch(g), 'p1', fp);
    expect(seen.size).toBeGreaterThan(1);
  });

  it('no eligible card among the 4: nothing can be added', () => {
    const g = cast([V.c2, V.c3, V.c4, V.c5]);
    drive(g, 'p1');
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(15);
  });
});
