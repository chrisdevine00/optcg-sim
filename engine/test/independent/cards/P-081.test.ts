/**
 * P-081 Dracule Mihawk (Blue Character, cost 4, 5000, Counter +1000, {Cross Guild}).
 * "[Activate:Main] You may return this Character to the owner's hand: If you have 3 or more blue
 * "Cross Guild" type Characters, play up to 1 "Cross Guild" type Character card with a cost of 5
 * from your hand."
 * Reading: returning Mihawk is the cost, paid before the condition is checked, so Mihawk himself no
 * longer counts: 3 OTHER blue Cross Guild Characters are needed.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  offered,
  pos,
  SC2,
  VN,
} from './helpers-prest-ind-g1.ts';

const M = 'P-081';
const CG = SC2.cg5; // blue Cross Guild, cost 5, vanilla
const CG6 = SC2.cg6; // blue Cross Guild, cost 6
const CG5B = SC2.cg5b; // blue Cross Guild, cost 5

function game(others: string[], handCards: string[] = [CG5B]) {
  const g = pos({ characters: [M, ...others], hand: handCards });
  activate(g, at(g, 'p1', 'characters', M));
  return g;
}

describe('P-081 Dracule Mihawk', () => {
  it('3 other blue Cross Guild Characters: returns Mihawk to the hand and plays a cost 5 Cross Guild Character', () => {
    const g = game([CG, CG, CG]);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', CG5B)]);
    expect(hand(g)).toEqual([M]);
    expect(chars(g, 'p1').sort()).toEqual([CG, CG, CG, CG5B].sort());
  });

  it('is offered as an [Activate: Main] on the field', () => {
    const g = pos({ characters: [M, CG, CG, CG], hand: [CG5B] });
    expect(canActivate(g, at(g, 'p1', 'characters', M))).toBe(true);
  });

  it('only cost-5 "Cross Guild" Characters are offered (not cost 4, not cost 6, not other types)', () => {
    const g = game([CG, CG, CG], [CG5B, CG6, SC2.cg4, VN.c5]);
    expect(offered(g)).toEqual([CG5B]);
  });

  it('with only 2 other blue Cross Guild Characters, nothing is played (Mihawk, the cost, no longer counts)', () => {
    const g = game([CG, CG]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g).sort()).toEqual([CG5B, M].sort());
    expect(chars(g, 'p1')).toEqual([CG, CG]);
  });

  it('blue Characters that are not Cross Guild do not count', () => {
    const g = game([CG, CG, SC2.blueVan]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g)).toContain(CG5B);
    expect(chars(g, 'p1')).toHaveLength(3);
  });

  it('Mihawk is returned to the hand even when the condition fails (it was the cost)', () => {
    const g = game([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g)).toContain(M);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('"up to 1": the Character may be left in the hand', () => {
    const g = game([CG, CG, CG]);
    chooseNone(g);
    expect(hand(g).sort()).toEqual([CG5B, M].sort());
    expect(chars(g, 'p1')).toHaveLength(3);
  });

  it('only 1 Character is played even with several candidates', () => {
    const g = game([CG, CG, CG], [CG5B, CG]);
    choose(g, [g.find('p1', 'hand', CG5B)]);
    expect(chars(g, 'p1')).toHaveLength(4);
    expect(hand(g).sort()).toEqual([CG, M].sort());
  });

  it('the opponent\'s blue Cross Guild Characters do not count ("you have")', () => {
    const g = pos({ characters: [M, CG, CG], hand: [CG5B] }, { characters: [CG, CG, CG] });
    activate(g, at(g, 'p1', 'characters', M));
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g)).toContain(CG5B);
  });
});
