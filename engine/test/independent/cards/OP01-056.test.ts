/**
 * OP01-056 Demon Face (Green Event, cost 6, {Hawkins Pirates}/{Supernovas}).
 * Card text: "[Main] K.O. up to 2 of your opponent's rested Characters with a cost of 5 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  activeDon,
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  hand,
  offered,
  pos,
  playFromHand,
  restedDon,
  trash,
  VN,
} from './helpers-op01-ind-g3.ts';

const E = 'OP01-056';
const rested = (card: string) => ({ card, rested: true });

describe('OP01-056 Demon Face', () => {
  it('costs 6 DON!!: it cannot be played with only 5 active', () => {
    const g = pos(
      { hand: [E], costArea: { active: 5, rested: 5 } },
      { characters: [rested(VN.c1)] },
    );
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
  });

  it('K.O.s two rested Characters (cost 5 is the boundary) and rests 6 DON!!', () => {
    const g = pos({ hand: [E] }, { characters: [rested(VN.c5), rested(VN.c2)] });
    playFromHand(g, E);
    choose(g, [at(g, 'p2', 'characters', VN.c5), at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2').sort()).toEqual([VN.c2, VN.c5].sort());
    expect(restedDon(g, 'p1')).toBe(6);
    expect(activeDon(g, 'p1')).toBe(4);
    expect(trash(g, 'p1')).toEqual([E]);
    expect(hand(g)).toEqual([]);
  });

  it('a rested Character with cost 6 is not a legal target', () => {
    const g = pos({ hand: [E] }, { characters: [rested(VN.c6), rested(VN.c3)] });
    playFromHand(g, E);
    expect(offered(g)).toEqual([VN.c3]);
  });

  it('active Characters are not legal targets', () => {
    const g = pos({ hand: [E] }, { characters: [VN.c1, rested(VN.c2)] });
    playFromHand(g, E);
    expect(offered(g)).toEqual([VN.c2]);
  });

  it('"up to 2": with three eligible Characters at most 2 can be chosen', () => {
    const g = pos({ hand: [E] }, { characters: [rested(VN.c1), rested(VN.c2), rested(VN.c3)] });
    playFromHand(g, E);
    expect(offered(g)).toHaveLength(3);
    choose(g, [at(g, 'p2', 'characters', VN.c1), at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('"up to 2": may K.O. just 1', () => {
    const g = pos({ hand: [E] }, { characters: [rested(VN.c1), rested(VN.c2)] });
    playFromHand(g, E);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
  });

  it('"up to 2": may K.O. none', () => {
    const g = pos({ hand: [E] }, { characters: [rested(VN.c1)] });
    playFromHand(g, E);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(trash(g, 'p1')).toEqual([E]);
  });

  it('with one eligible Character only that one is offered and K.O.’d', () => {
    const g = pos({ hand: [E] }, { characters: [rested(VN.c4), rested(VN.c8)] });
    playFromHand(g, E);
    expect(offered(g)).toEqual([VN.c4]);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toEqual([VN.c8]);
  });

  it('your own rested Characters are not targets', () => {
    const g = pos({ hand: [E], characters: [rested(VN.c1)] }, { characters: [rested(VN.c2)] });
    playFromHand(g, E);
    expect(offered(g)).toEqual([VN.c2]);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p1')).toEqual([VN.c1]);
    expect(atMain(g, 'p1')).toBe(true);
  });
});
