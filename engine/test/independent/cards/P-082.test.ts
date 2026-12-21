/**
 * P-082 Crocodile (Blue Character, cost 5, 7000, {Former Baroque Works}/{Cross Guild}).
 * "[Your Turn] [On Play] If your Leader has the {Cross Guild} type or a type including "Baroque
 * Works", place up to 1 of your opponent's Characters with 2000 power or less at the bottom of the
 * owner's deck."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  chars,
  choose,
  chooseNone,
  deck,
  kind,
  LD,
  LD2,
  offered,
  playFromHand,
  pos,
  times,
  VN,
} from './helpers-prest-ind-g1.ts';

const C = 'P-082';
const P0 = 'OP01-006'; // 0 power, cost 1
const P1000 = 'OP07-006'; // 1000 power, cost 1
const P2000 = 'OP01-077'; // 2000 power, cost 1

function game(leader: string, p2chars = [P2000, VN.c1]) {
  const g = pos({ leader, hand: [C] }, { characters: p2chars, deck: times(5, VN.mohji) });
  playFromHand(g, C);
  return g;
}

describe('P-082 Crocodile', () => {
  it('{Cross Guild} Leader: offers opponent Characters with 2000 power or less (3000 is not offered)', () => {
    const g = game(LD2.buggy);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([P2000]);
  });

  it('a Leader with a type including "Baroque Works" also qualifies', () => {
    const g = game(LD2.croc);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([P2000]);
  });

  it('a Leader with neither type: nothing happens', () => {
    const g = game(LD.luffy);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2').sort()).toEqual([P2000, VN.c1].sort());
  });

  it("places the chosen Character (2000, the boundary) at the bottom of its owner's deck", () => {
    const g = game(LD2.buggy);
    choose(g, [at(g, 'p2', 'characters', P2000)]);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    const d = deck(g, 'p2');
    expect(d).toHaveLength(6);
    expect(d[5]).toBe(P2000);
    expect(d[0]).toBe(VN.mohji);
  });

  it('lower power Characters (0 and 1000) are offered as well', () => {
    const g = game(LD2.buggy, [P0, P1000, P2000]);
    expect(offered(g)).toEqual([P0, P1000, P2000].sort());
  });

  it('only 1 Character is placed ("up to 1")', () => {
    const g = game(LD2.buggy, [P0, P1000, P2000]);
    choose(g, [at(g, 'p2', 'characters', P1000)]);
    expect(chars(g, 'p2').sort()).toEqual([P0, P2000].sort());
    expect(kind(g)).toBe('main');
  });

  it('"up to 1": may place nothing', () => {
    const g = game(LD2.buggy);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(deck(g, 'p2')).toHaveLength(5);
  });

  it('no Character with 2000 power or less: nothing to place', () => {
    const g = game(LD2.buggy, [VN.c1, VN.c2]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(deck(g, 'p2')).toHaveLength(5);
  });

  it("the Character is placed on the bottom of the OWNER's (opponent's) deck, not mine", () => {
    const g = game(LD2.buggy);
    choose(g, [at(g, 'p2', 'characters', P2000)]);
    expect(deck(g, 'p1')).not.toContain(P2000);
  });
});
