/**
 * P-063 Jinbe (Green Character, cost 4, 5000, Counter +2000, {Fish-Man}).
 * "[On Play] Rest up to 1 of your opponent's Characters with a cost of 1 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  choose,
  chooseNone,
  kind,
  offered,
  playFromHand,
  pos,
  S,
  VN,
  PW,
  chars,
} from './helpers-p2-ind-g2.ts';

const J = 'P-063';
const isRested = (g: ReturnType<typeof pos>, c: string, nth = 0) =>
  g.card(at(g, 'p2', 'characters', c, nth)).rested;

describe('P-063 Jinbe', () => {
  it('offers only opposing Characters with cost 1 or less', () => {
    const g = pos({ hand: [J] }, { characters: [VN.c1, VN.c2, VN.c3] });
    playFromHand(g, J);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1]);
  });

  it('rests the chosen Character (cost 1 is the boundary); others stay active', () => {
    const g = pos({ hand: [J] }, { characters: [VN.c1, VN.c2] });
    playFromHand(g, J);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(isRested(g, VN.c1)).toBe(true);
    expect(isRested(g, VN.c2)).toBe(false);
    expect(chars(g, 'p1')).toEqual([J]);
  });

  it('"up to 1": with two cost 1 Characters only one can be rested', () => {
    const g = pos({ hand: [J] }, { characters: [VN.c1, PW.p1000] });
    playFromHand(g, J);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(isRested(g, VN.c1)).toBe(true);
    expect(isRested(g, PW.p1000)).toBe(false);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('"up to 1": choosing nothing rests nothing', () => {
    const g = pos({ hand: [J] }, { characters: [VN.c1] });
    playFromHand(g, J);
    chooseNone(g);
    expect(isRested(g, VN.c1)).toBe(false);
  });

  it('no Character with cost 1 or less: nothing is asked and nothing is rested', () => {
    const g = pos({ hand: [J] }, { characters: [VN.c2, VN.c3] });
    playFromHand(g, J);
    expect(atMain(g, 'p1')).toBe(true);
    expect(isRested(g, VN.c2)).toBe(false);
    expect(isRested(g, VN.c3)).toBe(false);
  });

  it('a cost 2 Character is not a target (just above the limit)', () => {
    const g = pos({ hand: [J] }, { characters: [VN.c2] });
    playFromHand(g, J);
    expect(atMain(g, 'p1')).toBe(true);
    expect(isRested(g, VN.c2)).toBe(false);
  });

  it('the opposing Leader is never offered', () => {
    const g = pos({ hand: [J] }, { characters: [VN.c1] });
    playFromHand(g, J);
    expect(offered(g)).toEqual([VN.c1]);
  });

  it('only my opponent’s Characters are targeted, not mine', () => {
    const g = pos({ hand: [J], characters: [VN.c1] }, { characters: [PW.p1000] });
    playFromHand(g, J);
    expect(offered(g)).toEqual([PW.p1000]);
  });

  it('a second Jinbe played also asks (a rested Character is still a legal target)', () => {
    const g = pos({ hand: [J, J] }, { characters: [VN.c1, PW.p1000] });
    playFromHand(g, J);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    playFromHand(g, J);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([PW.p1000, VN.c1].sort());
    void S;
  });
});
