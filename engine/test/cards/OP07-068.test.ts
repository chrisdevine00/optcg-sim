/** OP07-068 Hamburg. */
import { describe, expect, it } from 'vitest';
import { addMost, dec, don, expectDecision, option } from './helpers.ts';
import { FOXY_L, mk } from './helpers-op07g3.ts';

const ID = 'OP07-068';
const start = (
  givenDon: number,
  mine: { active: number; rested: number },
  theirs: { active: number; rested: number },
) => {
  const g = mk(
    { leader: FOXY_L, characters: [{ card: ID, don: givenDon }], costArea: mine },
    { costArea: theirs },
  );
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  return g;
};

describe('OP07-068 Hamburg', () => {
  it("[DON!! x1][When Attacking] with DON!! on your field equal to or fewer than the opponent's: adds 1 DON!! from the DON!! deck, rested", () => {
    const g = start(1, { active: 3, rested: 0 }, { active: 5, rested: 0 });
    expectDecision(g, 'choose', 'p1');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
    expect(don(g, 'p1').deck).toBe(5);
  });

  it('equal counts qualify (given DON!! count as on the field: 3 + 1 given = 4 vs 4)', () => {
    const g = start(1, { active: 3, rested: 0 }, { active: 4, rested: 0 });
    expectDecision(g, 'choose', 'p1');
  });

  it('with more DON!! on the field than the opponent nothing is added (3 in the cost area + 2 given vs 4)', () => {
    const g = start(2, { active: 3, rested: 0 }, { active: 4, rested: 0 });
    expect(dec(g)?.kind).not.toBe('choose');
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('without a DON!! given to Hamburg the ability does not fire', () => {
    const g = start(0, { active: 3, rested: 0 }, { active: 5, rested: 0 });
    expect(dec(g)?.kind).not.toBe('choose');
    expect(don(g, 'p1').deck).toBe(7);
  });

  it('"up to 1": may add none', () => {
    const g = start(1, { active: 3, rested: 0 }, { active: 5, rested: 0 });
    const d = expectDecision(g, 'choose', 'p1');
    option(g, d.options!.at(-1)!.id);
    expect(don(g, 'p1').deck).toBe(6);
  });
});
