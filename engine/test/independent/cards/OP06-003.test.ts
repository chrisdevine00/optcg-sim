/**
 * OP06-003 Emporio.Ivankov (Red Character, cost 5, 6000, {Revolutionary Army}).
 * "[On Play] Look at 3 cards from the top of your deck and play up to 1 [Revolutionary Army] type
 * Character card with 5000 power or less. Then, place the rest at the bottom of your deck in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  activeDon,
  at,
  chars,
  choose,
  chooseNone,
  deck,
  FILM,
  kind,
  NF,
  offered,
  playFromHand,
  pos,
  restedOf,
  run,
  TY,
  where,
} from './helpers-op06-ind-g1.ts';

const IVAN = 'OP06-003';
const PAD = NF.mohji;

function game(top: string[]) {
  return pos({ hand: [IVAN], deck: [...top, ...Array(7).fill(PAD)] });
}

describe('OP06-003 Emporio.Ivankov', () => {
  it('offers only Revolutionary Army Characters with 5000 power or less among the top 3', () => {
    const g = game([TY.hack5000, TY.rev6000, NF.p3000]);
    playFromHand(g, IVAN);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([TY.hack5000]);
  });

  it('plays the chosen card for free and puts the other two at the bottom of the deck', () => {
    const g = game([TY.hack5000, TY.rev6000, NF.p3000]);
    playFromHand(g, IVAN);
    choose(g, [at(g, 'p1', 'deck', TY.hack5000)]);
    run(g);
    expect(chars(g).sort()).toEqual([IVAN, TY.hack5000].sort());
    expect(activeDon(g, 'p1')).toBe(5);
    expect(deck(g)).toHaveLength(9);
    expect(deck(g).slice(-2).sort()).toEqual([TY.rev6000, NF.p3000].sort());
    expect(deck(g)[0]).toBe(PAD);
    expect(restedOf(g, at(g, 'p1', 'characters', TY.hack5000))).toBe(false);
  });

  it('"up to 1": declining plays nothing and all 3 looked-at cards go to the bottom', () => {
    const g = game([TY.hack5000, TY.rev6000, NF.p3000]);
    playFromHand(g, IVAN);
    chooseNone(g);
    run(g);
    expect(chars(g)).toEqual([IVAN]);
    expect(deck(g)).toHaveLength(10);
    expect(deck(g)[0]).toBe(PAD);
    expect(deck(g).slice(-3).sort()).toEqual([TY.hack5000, TY.rev6000, NF.p3000].sort());
  });

  it('boundary: a 5000 power card qualifies and a 6000 power Revolutionary Army card does not', () => {
    const g = game([TY.rev6000, TY.hack5000, TY.koala4000]);
    playFromHand(g, IVAN);
    expect(offered(g)).toEqual([TY.hack5000, TY.koala4000].sort());
  });

  it('with no eligible card in the top 3 nothing is played and all 3 go to the bottom', () => {
    const g = game([TY.rev6000, NF.p3000, FILM.p3000]);
    playFromHand(g, IVAN);
    run(g);
    expect(chars(g)).toEqual([IVAN]);
    expect(deck(g)).toHaveLength(10);
    expect(deck(g)[0]).toBe(PAD);
    expect(deck(g).slice(-3).sort()).toEqual([TY.rev6000, NF.p3000, FILM.p3000].sort());
  });

  it('a non-Revolutionary-Army Character is never offered, whatever its power', () => {
    const g = game([NF.p3000, NF.p4000, NF.p5000]);
    playFromHand(g, IVAN);
    expect(kind(g) === 'choose' ? offered(g) : []).toEqual([]);
  });

  it('only the top 3 are looked at: an eligible 4th card stays in the deck in place', () => {
    const g = game([NF.p3000, NF.p4000, NF.p5000, TY.hack5000]);
    playFromHand(g, IVAN);
    if (kind(g) === 'choose') expect(offered(g)).toEqual([]);
    run(g);
    expect(chars(g)).toEqual([IVAN]);
    expect(deck(g)[0]).toBe(TY.hack5000);
    expect(deck(g)).toHaveLength(11);
    void where;
  });

  it('"up to 1": two eligible cards in the top 3, only one can be played', () => {
    const g = game([TY.hack5000, TY.koala4000, NF.p3000]);
    playFromHand(g, IVAN);
    choose(g, [at(g, 'p1', 'deck', TY.hack5000)]);
    run(g);
    expect(chars(g).sort()).toEqual([IVAN, TY.hack5000].sort());
    expect(deck(g).slice(-2).sort()).toEqual([TY.koala4000, NF.p3000].sort());
  });
});
