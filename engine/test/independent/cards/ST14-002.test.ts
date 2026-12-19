/**
 * ST14-002 Usopp (Black Character, cost 3, 4000, Counter +1000, {Straw Hat Crew}).
 * "[DON!! x1] [When Attacking] If you have a Character with a cost of 8 or more, K.O. up to 1 of
 *  your opponent's Characters with a cost of 4 or less."
 * Official Q&A: if this Character itself has a cost of 8 or more it can use the effect.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  attack,
  chars,
  chooseNone,
  closeEmpty,
  costOf,
  kind,
  LDR,
  mk,
  offeredCards,
  pick,
  S,
  SH,
  trash,
} from './helpers-st10-14-ind-g2.ts';

const U = 'ST14-002';
function swing(
  mine: (string | { card: string; don?: number })[],
  opp: string[],
  don = 1,
  leader: string | { card: string; don: number } = LDR.black,
) {
  const g = mk({ leader, characters: [{ card: U, don }, ...mine] }, { characters: opp });
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
  return g;
}

describe('ST14-002 Usopp', () => {
  it('with an 8-cost Character: K.O.s the chosen opponent Character with cost 4 or less', () => {
    const g = swing([SH.c8], [S.c4, S.c6]);
    pick(g, at(g, 'p2', 'characters', S.c4));
    expect(chars(g, 'p2')).toEqual([S.c6]);
    expect(trash(g, 'p2')).toEqual([S.c4]);
  });

  it('cost 4 is the boundary: cost 5 is not offered', () => {
    const g = swing([SH.c8], [S.c5, S.c4, S.c1]);
    expect(offeredCards(g)).toEqual([S.c1, S.c4].sort());
  });

  it('a 7-cost Character is not enough: the effect does nothing', () => {
    const g = swing([SH.c7], [S.c2]);
    closeEmpty(g);
    expect(chars(g, 'p2')).toEqual([S.c2]);
    expect(kind(g)).toBe('block');
  });

  it('with no other Character, Usopp (cost 3) does not qualify', () => {
    const g = swing([], [S.c2]);
    closeEmpty(g);
    expect(chars(g, 'p2')).toEqual([S.c2]);
  });

  it('"up to 1": may choose nothing', () => {
    const g = swing([SH.c8], [S.c2]);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([S.c2]);
  });

  it('K.O.s only one Character', () => {
    const g = swing([SH.c8], [S.c2, S.c3]);
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(chars(g, 'p2')).toEqual([S.c3]);
  });

  it('[DON!! x1]: with no DON!! given to Usopp the attack triggers nothing', () => {
    const g = swing([SH.c8], [S.c2], 0);
    expect(kind(g)).toBe('block');
    expect(chars(g, 'p2')).toEqual([S.c2]);
  });

  it('an opponent 8-cost Character does not count: only my own Characters', () => {
    const g = swing([], [S.c2, S.c8]);
    closeEmpty(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('the +1 cost of the Leader ST14-001 counts: a printed 7-cost Character is 8', () => {
    const g = swing([SH.c7], [S.c2], 1, { card: LDR.luffyB, don: 1 });
    expect(offeredCards(g)).toEqual([S.c2]);
  });

  it('Q&A: Usopp himself with cost 8 or more can use it (3 +1 Leader +2 Jinbe +2 Heracles)', () => {
    const g = mk(
      {
        leader: { card: LDR.luffyB, don: 1 },
        characters: [{ card: U, don: 1 }, 'ST14-004', 'ST14-011'],
      },
      { characters: [S.c2] },
    );
    const usopp = at(g, 'p1', 'characters', U);
    activate(g, at(g, 'p1', 'characters', 'ST14-004'));
    pick(g, usopp);
    activate(g, at(g, 'p1', 'characters', 'ST14-011'));
    pick(g, usopp);
    expect(costOf(g, usopp)).toBe(8);
    attack(g, usopp, g.leader('p2'));
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(chars(g, 'p2')).toEqual([]);
  });
});
