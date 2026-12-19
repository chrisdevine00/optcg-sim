/**
 * ST12-001 Roronoa Zoro & Sanji (Blue/Green Leader, 5000, 4 Life, {Straw Hat Crew}).
 * "[DON!! x1][When Attacking][Once Per Turn] You may return 1 of your Characters with a cost of 2
 *  or more to the owner's hand: Set up to 1 of your Characters with 7000 power or less as active."
 * Official Q&A: a Character with base 7000 power that has been raised to 8000 by a DON!! given to it
 * cannot be set active.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  choices,
  chooseNone,
  hand,
  isRested,
  kind,
  LDR,
  mk,
  no,
  pick,
  S,
  yes,
  chars,
} from './helpers-st10-14-ind-g2.ts';

const L = LDR.zs;

/** Leader (with DON!! x1) attacks; the optional is pending. */
function swing(p1chars: (string | { card: string; rested?: boolean; don?: number })[], don = 1) {
  const g = mk({ leader: { card: L, don }, characters: p1chars }, { characters: [S.c1] });
  attack(g, g.leader('p1'), g.leader('p2'));
  return g;
}

describe('ST12-001 Roronoa Zoro & Sanji', () => {
  it('returns a cost-2+ Character to hand as the cost, then sets a rested Character active', () => {
    const g = swing([S.c2, { card: S.c4, rested: true }]);
    expect(kind(g)).toBe('optional');
    yes(g);
    pick(g, at(g, 'p1', 'characters', S.c2));
    expect(hand(g)).toEqual([S.c2]);
    // the only Character left is the rested Sanji-sized 6000 one
    expect(isRested(g, at(g, 'p1', 'characters', S.c4))).toBe(true);
    pick(g, at(g, 'p1', 'characters', S.c4));
    expect(isRested(g, at(g, 'p1', 'characters', S.c4))).toBe(false);
    expect(chars(g, 'p1')).toEqual([S.c4]);
  });

  it('is a "may": declining pays nothing and sets nothing', () => {
    const g = swing([S.c2, { card: S.c4, rested: true }]);
    no(g);
    expect(hand(g)).toEqual([]);
    expect(isRested(g, at(g, 'p1', 'characters', S.c4))).toBe(true);
    expect(kind(g)).toBe('block');
  });

  it('cost: only Characters with a cost of 2 or more are offered (a cost-1 Character is not)', () => {
    const g = swing([S.c1, S.c2, S.c3]);
    yes(g);
    expect(choices(g).sort()).toEqual(
      [at(g, 'p1', 'characters', S.c2), at(g, 'p1', 'characters', S.c3)].sort(),
    );
  });

  it('cannot be used when no Character has a cost of 2 or more', () => {
    const g = swing([S.c1]);
    // Either never offered, or offered with no way to pay; in both cases nothing is returned.
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      no(g);
    }
    expect(hand(g)).toEqual([]);
    expect(chars(g, 'p1')).toEqual([S.c1]);
  });

  it('target: 7000 power is allowed (boundary), 8000 is not offered', () => {
    const g = swing([
      S.c2,
      { card: S.c5, rested: true }, // 7000
      { card: S.c6, rested: true }, // 8000
    ]);
    yes(g);
    pick(g, at(g, 'p1', 'characters', S.c2));
    expect(choices(g).sort()).toEqual([at(g, 'p1', 'characters', S.c5)].sort());
    pick(g, at(g, 'p1', 'characters', S.c5));
    expect(isRested(g, at(g, 'p1', 'characters', S.c5))).toBe(false);
    expect(isRested(g, at(g, 'p1', 'characters', S.c6))).toBe(true);
  });

  it('Q&A: a base-7000 Character raised to 8000 by a given DON!! cannot be set active', () => {
    const g = mk(
      {
        leader: { card: L, don: 1 },
        characters: [S.c2, { card: S.c5, rested: true, don: 1 }],
        costArea: { active: 8, rested: 0 },
      },
      { characters: [S.c1] },
    );
    expect(g.power(at(g, 'p1', 'characters', S.c5))).toBe(8000);
    attack(g, g.leader('p1'), g.leader('p2'));
    yes(g);
    pick(g, at(g, 'p1', 'characters', S.c2));
    // No legal target now: the Character stays rested whatever happens next.
    if (kind(g) === 'choose') {
      expect(choices(g)).not.toContain(at(g, 'p1', 'characters', S.c5));
      chooseNone(g);
    }
    expect(isRested(g, at(g, 'p1', 'characters', S.c5))).toBe(true);
  });

  it('the returned Character is gone, so it cannot also be the one set active', () => {
    const g = swing([{ card: S.c2, rested: true }]);
    yes(g);
    // the only Character that can be returned is paid automatically (one candidate)
    expect(hand(g)).toEqual([S.c2]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(kind(g)).not.toBe('choose');
  });

  it('"up to 1": after paying, the player may set nothing active', () => {
    const g = swing([S.c2, { card: S.c4, rested: true }]);
    yes(g);
    pick(g, at(g, 'p1', 'characters', S.c2));
    chooseNone(g);
    expect(isRested(g, at(g, 'p1', 'characters', S.c4))).toBe(true);
    expect(hand(g)).toEqual([S.c2]);
  });

  it('[DON!! x1]: with no DON!! given to the Leader the effect does not trigger', () => {
    const g = mk(
      { leader: L, characters: [S.c2, { card: S.c4, rested: true }] },
      { characters: [S.c1] },
    );
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(kind(g)).toBe('block');
    expect(hand(g)).toEqual([]);
  });

  it("[When Attacking] is the Leader's own: a Character attacking does not trigger it", () => {
    const g = mk(
      { leader: { card: L, don: 1 }, characters: [S.c2, { card: S.c4, rested: true }] },
      { characters: [S.c1] },
    );
    // Rest-free attacker: the cost-2 Character (not summoning sick: placed as a bare id)
    attack(g, at(g, 'p1', 'characters', S.c2), g.leader('p2'));
    expect(kind(g)).toBe('block');
  });
});
