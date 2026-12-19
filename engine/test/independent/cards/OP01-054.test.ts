/**
 * OP01-054 X.Drake (Green Character, cost 5, 6000, Counter +1000, {Drake Pirates}/{Navy}/{Supernovas}).
 * Card text: "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  kind,
  offered,
  pos,
  playFromHand,
  sorted,
  trash,
  VN,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-054';
const rested = (card: string) => ({ card, rested: true });

describe('OP01-054 X.Drake', () => {
  it('K.O.s a rested opponent Character with cost 4 (the boundary)', () => {
    const g = pos({ hand: [U] }, { characters: [rested(VN.c4)] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([VN.c4]);
  });

  it('a rested Character with cost 5 is not a legal target', () => {
    const g = pos({ hand: [U] }, { characters: [rested(VN.c5), rested(VN.c2)] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c2]);
  });

  it('an active Character with cost 4 or less is not a legal target', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c2, rested(VN.c1)] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c1]);
  });

  it('with only active or too expensive Characters nothing is K.O.’d', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c2, rested(VN.c6)] });
    playFromHand(g, U);
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = pos({ hand: [U] }, { characters: [rested(VN.c2)] });
    playFromHand(g, U);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });

  it('"up to 1": with two eligible Characters only the chosen one is K.O.’d', () => {
    const g = pos({ hand: [U] }, { characters: [rested(VN.c2), rested(VN.c3)] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
    expect(trash(g, 'p2')).toEqual([VN.c3]);
  });

  it('only opponent Characters are offered, not your own rested ones', () => {
    const g = pos({ hand: [U], characters: [rested(VN.c1)] }, { characters: [rested(VN.c2)] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c2]);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(sorted(chars(g, 'p1'))).toEqual(sorted([VN.c1, U]));
  });

  it('the opponent’s rested Leader is not a target', () => {
    const g = pos({ hand: [U] }, { leader: { card: 'ST01-001', rested: true } });
    playFromHand(g, U);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.card(g.leader('p2')).rested).toBe(true);
    expect(atMain(g, 'p1')).toBe(true);
  });
});
