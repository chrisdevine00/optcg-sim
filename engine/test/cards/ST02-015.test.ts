/** ST02-015 Scalpel. */
import { describe, expect, it } from 'vitest';
import {
  answerCount,
  counterG,
  don,
  endCounter,
  none,
  pick,
  takeDamage,
  trigG,
  useCounter,
} from './helpers-st0109g2.ts';

const ID = 'ST02-015';

describe('ST02-015 Scalpel', () => {
  it('[Counter]: +2000 power during this battle, then sets 1 DON!! active', () => {
    const g = counterG({ hand: [ID], costArea: { active: 3, rested: 3 } });
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    answerCount(g, 1);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 3 }); // paid 1, set 1 back
    endCounter(g);
    takeDamage(g);
    expect(g.power(g.leader('p1'))).toBe(5000); // the +2000 lasted this battle only
  });

  it('Q34: may set no DON!! active ("up to 1")', () => {
    const g = counterG({ hand: [ID], costArea: { active: 3, rested: 3 } });
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    answerCount(g, 0);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 4 });
  });

  it('"up to 1": the +2000 may be skipped and the DON!! is still set active', () => {
    const g = counterG({ hand: [ID], costArea: { active: 3, rested: 3 } });
    useCounter(g, ID);
    none(g);
    answerCount(g, 1);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 3 });
  });

  it('[Trigger]: sets up to 2 DON!! active', () => {
    const g = trigG(ID, { costArea: { active: 1, rested: 4 } });
    g.act({ type: 'trigger', activate: true });
    answerCount(g, 2);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
  });

  it('Q35: the [Trigger] works with fewer than 2 rested DON!! (sets only the 1 there is)', () => {
    const g = trigG(ID, { costArea: { active: 4, rested: 1 } });
    g.act({ type: 'trigger', activate: true });
    answerCount(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 0 });
    const h = trigG(ID, { costArea: { active: 5, rested: 0 } });
    h.act({ type: 'trigger', activate: true });
    expect(don(h, 'p1')).toMatchObject({ active: 5, rested: 0 });
  });
});
