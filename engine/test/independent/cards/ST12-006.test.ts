/**
 * ST12-006 Yosaku & Johnny (Green Character, cost 2, 3000, Counter +1000, {East Blue}).
 * "[DON!! x1][When Attacking] Choose one:
 *  - Rest up to 1 of your opponent's Characters with a cost of 2 or less.
 *  - K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  choices,
  chooseNone,
  chars,
  closeEmpty,
  isRested,
  kind,
  LDR,
  mk,
  mode,
  pick,
  S,
  idle,
  offeredCards,
  trash,
} from './helpers-st10-14-ind-g2.ts';

const Y = 'ST12-006';
function swing(opp: (string | { card: string; rested?: boolean })[], don = 1) {
  const g = mk({ leader: LDR.green, characters: [{ card: Y, don }] }, { characters: opp });
  attack(g, at(g, 'p1', 'characters', Y), g.leader('p2'));
  return g;
}

describe('ST12-006 Yosaku & Johnny', () => {
  it('offers the two modes', () => {
    const g = swing([S.c2]);
    expect(kind(g)).toBe('choose');
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(2);
  });

  it('mode 1: rests an opponent Character with cost 2 or less', () => {
    const g = swing([S.c2, S.c3]);
    mode(g, /^Rest/);
    expect(offeredCards(g)).toEqual([S.c2]);
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(isRested(g, at(g, 'p2', 'characters', S.c2))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', S.c3))).toBe(false);
  });

  it('mode 1: a cost-3 Character is not a legal target (boundary)', () => {
    const g = swing([S.c3]);
    mode(g, /^Rest/);
    closeEmpty(g);
    expect(isRested(g, at(g, 'p2', 'characters', S.c3))).toBe(false);
    expect(kind(g)).toBe('block');
  });

  it('mode 1 "up to 1": may choose nothing', () => {
    const g = swing([S.c2]);
    mode(g, /^Rest/);
    chooseNone(g);
    expect(isRested(g, at(g, 'p2', 'characters', S.c2))).toBe(false);
  });

  it('mode 2: K.O.s a rested opponent Character with cost 2 or less', () => {
    const g = swing([
      { card: S.c2, rested: true },
      { card: S.c3, rested: true },
    ]);
    mode(g, /^K\.O\./);
    expect(offeredCards(g)).toEqual([S.c2]);
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(chars(g, 'p2')).toEqual([S.c3]);
    expect(trash(g, 'p2')).toEqual([S.c2]);
  });

  it('mode 2: an active (not rested) Character is not a legal target', () => {
    const g = swing([S.c2]);
    mode(g, /^K\.O\./);
    closeEmpty(g);
    expect(chars(g, 'p2')).toEqual([S.c2]);
  });

  it('mode 2 does not rest first: the Character must already be rested (mode 1 then mode 2 are separate uses)', () => {
    const g = swing([S.c2, { card: S.c1, rested: true }]);
    mode(g, /^K\.O\./);
    expect(offeredCards(g)).toEqual([S.c1]);
  });

  it('[DON!! x1]: with no DON!! given it does not trigger', () => {
    const g = swing([S.c2], 0);
    expect(kind(g)).toBe('block');
    expect(isRested(g, at(g, 'p2', 'characters', S.c2))).toBe(false);
  });

  it('only the Characters are targets, not the opponent Leader', () => {
    const g = swing([S.c1]);
    mode(g, /^Rest/);
    expect(choices(g)).not.toContain(g.leader('p2'));
    pick(g, at(g, 'p2', 'characters', S.c1));
    expect(idle(g, 'p1') || kind(g) === 'block').toBe(true);
  });
});
