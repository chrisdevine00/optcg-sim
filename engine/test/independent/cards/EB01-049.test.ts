/**
 * EB01-049 T-Bone (Character, Black, cost 5, 5000, Counter +2000, {Slash}, {Navy}/{Water Seven}).
 * "[On Play] K.O. up to 1 of your opponent's Characters with a cost of 2 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  chars,
  choose,
  chooseNone,
  game,
  kind,
  LD,
  offeredCards,
  play,
  trash,
  VN,
} from './helpers-eb01-ind-g2.ts';

const T = 'EB01-049';

function tbone(p2: Record<string, unknown> | string[], p1: Record<string, unknown> = {}) {
  const g = game(LD.cp9, { hand: [T], ...p1 }, Array.isArray(p2) ? { characters: p2 } : p2);
  play(g, g.find('p1', 'hand', T));
  return g;
}

describe('EB01-049 T-Bone', () => {
  it('is played as a 5000 power Character', () => {
    const g = tbone([]);
    expect(g.power(g.find('p1', 'characters', T))).toBe(5000);
  });

  it('[On Play]: K.O.s a cost 2 Character (the boundary)', () => {
    const g = tbone([VN.c2, VN.c3]);
    choose(g, [g.find('p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g, 'p2')).toEqual([VN.c2]);
  });

  it('K.O.s a cost 1 Character', () => {
    const g = tbone([VN.c1]);
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('offers only cost 2 or less: not cost 3, 4 or 8', () => {
    const g = tbone([VN.c1, VN.c2, VN.c3, VN.c4, VN.c8]);
    expect(offeredCards(g)).toEqual([VN.c1, VN.c2].sort());
  });

  it('"up to 1": may choose nothing', () => {
    const g = tbone([VN.c1, VN.c2]);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('K.O.s at most one Character', () => {
    const g = tbone([VN.c1, VN.c2]);
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
    expect(kind(g)).toBe('main');
  });

  it("no Character of cost 2 or less on the opponent side: nothing is asked or K.O.'d", () => {
    const g = tbone([VN.c3, VN.c4]);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('never targets your own Characters', () => {
    const g = tbone([VN.c1], { hand: [T], characters: [VN.c2] });
    expect(offeredCards(g)).toEqual([VN.c1]);
  });

  it('can K.O. a rested Character as well as an active one', () => {
    const g = tbone({ characters: [{ card: VN.c2, rested: true }] });
    choose(g, [g.find('p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([]);
  });
});
