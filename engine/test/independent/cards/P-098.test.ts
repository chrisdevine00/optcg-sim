/**
 * P-098 Buggy (Blue Character, cost 10, 12000, no Counter, {The Four Emperors}/{Cross Guild}).
 * "[Blocker]
 *  [On Play] If you do not have 5 Characters with a cost of 5 or more, place this Character at the
 *  bottom of the owner's deck."
 * Buggy is on the field when his [On Play] resolves, so he is one of the Characters he counts.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  blockers,
  chars,
  deck,
  hand,
  kind,
  playFromHand,
  pos,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-098';
const HIGH = [VN.c5, VN.c6, VN.c7, VN.c8]; // costs 5, 6, 7, 8

function played(others: string[], p2chars: string[] = []) {
  const g = pos({ hand: [U], characters: others }, { characters: p2chars });
  playFromHand(g, U);
  return g;
}

describe('P-098 Buggy', () => {
  it('[Blocker]: he can block an attack on my Leader', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', U)]);
  });

  it('4 other Characters with cost 5+ (5 with Buggy): he stays on the field', () => {
    const g = played(HIGH);
    expect(chars(g, 'p1')).toEqual([...HIGH, U]);
    expect(kind(g)).toBe('main');
  });

  it('only 3 other Characters with cost 5+ (4 with Buggy): he is placed at the bottom of my deck', () => {
    const g = played(HIGH.slice(0, 3));
    expect(chars(g, 'p1')).toEqual(HIGH.slice(0, 3));
    expect(deck(g, 'p1')).toHaveLength(11);
    expect(deck(g, 'p1').at(-1)).toBe(U);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('no other Characters: he goes to the bottom of the deck', () => {
    const g = played([]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(deck(g, 'p1').at(-1)).toBe(U);
  });

  it('Characters with cost 4 or less do not count: 3 high + 1 cost-4 + Buggy is only 4', () => {
    const g = played([VN.c5, VN.c6, VN.c7, VN.c4]);
    expect(chars(g, 'p1')).toEqual([VN.c5, VN.c6, VN.c7, VN.c4]);
    expect(deck(g, 'p1').at(-1)).toBe(U);
  });

  it('boundary: a cost 5 Character counts (4 others of cost 5 each + Buggy)', () => {
    const g = played([VN.c5, VN.c5, VN.c5, VN.c5]);
    expect(chars(g, 'p1')).toHaveLength(5);
    expect(chars(g, 'p1')).toContain(U);
  });

  it("the opponent's Characters do not count", () => {
    const g = played(HIGH.slice(0, 3), [VN.c5, VN.c6, VN.c7, VN.c8, VN.c10]);
    expect(chars(g, 'p1')).not.toContain(U);
    expect(deck(g, 'p1').at(-1)).toBe(U);
  });

  it("it is placed in the owner's deck, not trashed or returned to hand", () => {
    const g = played(HIGH.slice(0, 2));
    expect(g.zone('p1', 'trash')).toHaveLength(0);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
