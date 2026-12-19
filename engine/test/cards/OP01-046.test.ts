/** OP01-046 Denjiro. */
import { describe, expect, it } from 'vitest';
import { dec, don, setMost } from './helpers.ts';
import { attackLeader, mk, mkOden } from './helpers-op01g3.ts';

const ID = 'OP01-046';
const start = (oden: boolean, given = 1) =>
  (oden ? mkOden : mk)({
    characters: [{ card: ID, don: given }],
    costArea: { active: 2, rested: 5 },
  });

describe('OP01-046 Denjiro', () => {
  it('[DON!! x1][When Attacking] with [Kouzuki Oden] as Leader: sets up to 2 DON!! as active', () => {
    const g = start(true);
    const before = don(g, 'p1');
    attackLeader(g, g.find('p1', 'characters', ID));
    setMost(g);
    expect(don(g, 'p1').active).toBe(before.active + 2);
    expect(don(g, 'p1').rested).toBe(before.rested - 2);
  });

  it('QA-OP01 Q31: with another Leader it can attack and nothing happens', () => {
    const g = start(false);
    const before = don(g, 'p1');
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p1')).toEqual(before);
  });

  it('without a DON!! card given nothing happens', () => {
    const g = start(true, 0);
    const before = don(g, 'p1');
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p1')).toEqual(before);
  });

  it('only DON!! in the cost area is set: fewer rested than 2 sets what there is', () => {
    const g = mkOden({ characters: [{ card: ID, don: 1 }], costArea: { active: 4, rested: 1 } });
    attackLeader(g, g.find('p1', 'characters', ID));
    if (dec(g)?.kind === 'choose') setMost(g);
    expect(don(g, 'p1').rested).toBe(0);
  });
});
