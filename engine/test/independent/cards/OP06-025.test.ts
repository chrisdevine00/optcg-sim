/**
 * OP06-025 Camie (Green Character, cost 1, 2000, Counter +1000, {Merfolk}).
 * "[On Play] Look at 4 cards from the top of your deck; reveal up to 1 "Fish-Man" or "Merfolk" type
 * card other than [Camie] and add it to your hand. Then, place the rest at the bottom of your deck
 * in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  choose,
  chooseNone,
  deck,
  hand,
  kind,
  NF,
  offered,
  playFromHand,
  pos,
  run,
  TY,
} from './helpers-op06-ind-g1.ts';

const CAMIE = 'OP06-025';
/** OP03-101 Camie: Yellow, cost 1, 3000, {Merfolk}. Also named [Camie]. */
const OTHER_CAMIE = 'OP03-101';
const PAD = NF.mohji;

function game(top: string[]) {
  return pos({ hand: [CAMIE], deck: [...top, ...Array(8).fill(PAD)] });
}

describe('OP06-025 Camie', () => {
  it('offers Fish-Man and Merfolk cards among the top 4, and only those', () => {
    const g = game([TY.fish3, TY.merfolk3, NF.p3000, NF.p4000]);
    playFromHand(g, CAMIE);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([TY.fish3, TY.merfolk3].sort());
  });

  it('a card named [Camie] is not offered, even though it is a Merfolk (this printing or another)', () => {
    const g = game([OTHER_CAMIE, CAMIE, TY.fish3, NF.p3000]);
    playFromHand(g, CAMIE);
    expect(offered(g)).toEqual([TY.fish3]);
  });

  it('adds the chosen Fish-Man card to hand, rest to the bottom', () => {
    const g = game([NF.p3000, TY.fish3, TY.merfolk3, NF.p4000]);
    playFromHand(g, CAMIE);
    choose(g, [at(g, 'p1', 'deck', TY.fish3)]);
    run(g);
    expect(hand(g)).toEqual([TY.fish3]);
    expect(deck(g)).toHaveLength(11);
    expect(deck(g)[0]).toBe(PAD);
    expect(deck(g).slice(-3).sort()).toEqual([NF.p3000, TY.merfolk3, NF.p4000].sort());
  });

  it('adds a Merfolk card the same way', () => {
    const g = game([TY.merfolk3, NF.p3000, NF.p4000, NF.p5000]);
    playFromHand(g, CAMIE);
    choose(g, [at(g, 'p1', 'deck', TY.merfolk3)]);
    run(g);
    expect(hand(g)).toEqual([TY.merfolk3]);
  });

  it('"up to 1": may take nothing; then all 4 go to the bottom', () => {
    const g = game([TY.fish3, TY.merfolk3, NF.p3000, NF.p4000]);
    playFromHand(g, CAMIE);
    chooseNone(g);
    run(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(12);
    expect(deck(g)[0]).toBe(PAD);
    expect(deck(g).slice(-4).sort()).toEqual([TY.fish3, TY.merfolk3, NF.p3000, NF.p4000].sort());
  });

  it('"up to 1": with two eligible cards only one can be added', () => {
    const g = game([TY.fish3, TY.merfolk3, TY.fish4, NF.p3000]);
    playFromHand(g, CAMIE);
    choose(g, [at(g, 'p1', 'deck', TY.fish3)]);
    run(g);
    expect(hand(g)).toEqual([TY.fish3]);
  });

  it('only the top 4 are looked at: an eligible 5th card is not offered', () => {
    const g = game([NF.p3000, NF.p4000, NF.p5000, NF.p6000, TY.fish3]);
    playFromHand(g, CAMIE);
    if (kind(g) === 'choose') expect(offered(g)).toEqual([]);
    run(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)[0]).toBe(TY.fish3);
  });

  it('with no eligible card nothing is added and the 4 cards go to the bottom', () => {
    const g = game([NF.p3000, NF.p4000, NF.p5000, NF.p6000]);
    playFromHand(g, CAMIE);
    run(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)[0]).toBe(PAD);
    expect(deck(g).slice(-4).sort()).toEqual([NF.p3000, NF.p4000, NF.p5000, NF.p6000].sort());
  });

  it('a card that is both Fish-Man and another type counts (Hack: Fish-Man / Revolutionary Army)', () => {
    const g = game([TY.hack5000, NF.p3000, NF.p4000, NF.p5000]);
    playFromHand(g, CAMIE);
    expect(offered(g)).toEqual([TY.hack5000]);
  });
});
