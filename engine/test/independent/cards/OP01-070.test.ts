/**
 * OP01-070 Dracule Mihawk (Blue Character, cost 9, 9000, {The Seven Warlords of the Sea}).
 * Card text: "[On Play] Place up to 1 Character with a cost of 7 or less at the bottom of the owner's deck."
 * Q&A: it can place your own Character.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  deck,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  restedDon,
  trash,
  VN,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-070';

describe('OP01-070 Dracule Mihawk', () => {
  it('places an opponent Character with cost 7 (the boundary) at the bottom of its owner’s deck', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c7], deck: [VN.c1, VN.c2, VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c7)]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(deck(g, 'p2')).toEqual([VN.c1, VN.c2, VN.c3, VN.c7]);
    expect(hand(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('a Character with cost 8 is not offered', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c8, VN.c6] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c6]);
  });

  it('Q&A: it can place your own Character at the bottom of your own deck', () => {
    const g = pos({ hand: [U], characters: [VN.c3], deck: [VN.c1, VN.c2] });
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(chars(g)).toEqual([U]);
    expect(deck(g)).toEqual([VN.c1, VN.c2, VN.c3]);
  });

  it('both players’ Characters are offered together', () => {
    const g = pos({ hand: [U], characters: [VN.c3] }, { characters: [VN.c4] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c3, VN.c4].sort());
  });

  it('Mihawk himself (cost 9) is not offered', () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([]);
      chooseNone(g);
    }
    expect(chars(g)).toEqual([U]);
  });

  it('"up to 1": may place nothing', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c2] });
    playFromHand(g, U);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('"up to 1": only one Character is placed even with two eligible', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c2, VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(deck(g, 'p2').at(-1)).toBe(VN.c2);
  });

  it('a rested Character can be placed too', () => {
    const g = pos({ hand: [U] }, { characters: [{ card: VN.c5, rested: true }] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('costs 9 DON!!', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c2] });
    playFromHand(g, U);
    expect(restedDon(g, 'p1')).toBe(9);
  });

  it('cannot be played with only 8 active DON!!', () => {
    const g = pos({ hand: [U], costArea: { active: 8, rested: 2 } });
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
  });
});
