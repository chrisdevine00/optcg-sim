/** OP07-015 Monkey.D.Dragon. */
import { describe, expect, it } from 'vitest';
import {
  at,
  canHit,
  choices,
  don,
  expectDecision,
  mk,
  option,
  pick,
  play,
  V,
} from './helpers-op07g2.ts';

const ID = 'OP07-015';
const start = () => {
  const g = mk({ hand: [ID], characters: [V.c1] });
  play(g, ID);
  return g;
};

describe('OP07-015 Monkey.D.Dragon', () => {
  it('[On Play]: gives up to 2 rested DON!! to the Leader (a count, then one card)', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    option(g, '2');
    // The Leader and every Character (Dragon himself included) are candidates; the opponent is not.
    expect(choices(g).sort()).toEqual(
      [g.leader('p1'), at(g, 'p1', 'characters', ID), at(g, 'p1', 'characters', V.c1)].sort(),
    );
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(2);
    // Dragon cost 8: 8 rested, 2 active left; the two given were rested ones.
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 6, given: 2 });
  });

  it('both DON!! go to the same card, which may be a Character', () => {
    const g = start();
    option(g, '2');
    pick(g, [at(g, 'p1', 'characters', V.c1)]);
    expect(g.card(at(g, 'p1', 'characters', V.c1)).don).toBe(2);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it('"up to 2": 1 gives 1 and 0 gives nothing', () => {
    const one = start();
    option(one, '1');
    pick(one, [one.leader('p1')]);
    expect(don(one, 'p1')).toMatchObject({ rested: 7, given: 1 });
    const zero = start();
    option(zero, '0');
    expect(don(zero, 'p1')).toMatchObject({ rested: 8, given: 0 });
  });

  it('[Rush]: can attack on the turn it is played', () => {
    const g = start();
    option(g, '0');
    expectDecision(g, 'main', 'p1');
    expect(canHit(g, at(g, 'p1', 'characters', ID), g.leader('p2'))).toBe(true);
  });
});
