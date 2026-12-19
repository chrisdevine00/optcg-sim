/**
 * ST12-008 Roronoa Zoro (Green Character, cost 4, 6000, no Counter, {Straw Hat Crew}).
 * "[DON!! x1][When Attacking] Rest up to 1 of your opponent's Characters with a cost of 6 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  choices,
  chooseNone,
  isRested,
  kind,
  LDR,
  mk,
  pick,
  S,
  closeEmpty,
  offeredCards,
} from './helpers-st10-14-ind-g2.ts';

const Z = 'ST12-008';
function swing(opp: string[], don = 1) {
  const g = mk({ leader: LDR.green, characters: [{ card: Z, don }] }, { characters: opp });
  attack(g, at(g, 'p1', 'characters', Z), g.leader('p2'));
  return g;
}

describe('ST12-008 Roronoa Zoro', () => {
  it('rests the chosen opponent Character', () => {
    const g = swing([S.c4]);
    expect(kind(g)).toBe('choose');
    pick(g, at(g, 'p2', 'characters', S.c4));
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(true);
  });

  it('cost 6 is allowed, cost 7 is not (boundary)', () => {
    const g = swing([S.c6, S.c7, S.c1]);
    expect(offeredCards(g)).toEqual([S.c1, S.c6].sort());
  });

  it('a cost-7 Character alone: nothing can be rested', () => {
    const g = swing([S.c7]);
    closeEmpty(g);
    expect(isRested(g, at(g, 'p2', 'characters', S.c7))).toBe(false);
    expect(kind(g)).toBe('block');
  });

  it('"up to 1": may choose nothing', () => {
    const g = swing([S.c2]);
    chooseNone(g);
    expect(isRested(g, at(g, 'p2', 'characters', S.c2))).toBe(false);
  });

  it('rests only one Character', () => {
    const g = swing([S.c2, S.c3]);
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(isRested(g, at(g, 'p2', 'characters', S.c3))).toBe(false);
  });

  it('the opponent Leader is not a legal target (Characters only)', () => {
    const g = swing([S.c2]);
    expect(choices(g)).not.toContain(g.leader('p2'));
  });

  it('[DON!! x1]: without a DON!! given the attack triggers nothing', () => {
    const g = swing([S.c2], 0);
    expect(kind(g)).toBe('block');
    expect(isRested(g, at(g, 'p2', 'characters', S.c2))).toBe(false);
  });

  it('a rested Character resting again is harmless (still a legal target)', () => {
    const g = swing([S.c2]);
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(kind(g)).toBe('block');
  });

  it('a rested Character cannot block: resting the only Blocker lets the attack through', () => {
    // OP09-072 Franky: [Blocker], cost 4
    const g = swing(['OP09-072']);
    pick(g, at(g, 'p2', 'characters', 'OP09-072'));
    expect(g.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(false);
  });
});
