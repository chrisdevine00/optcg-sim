/** ST02-016 Repel. */
import { describe, expect, it } from 'vitest';
import {
  answerCount,
  counterG,
  don,
  endCounter,
  none,
  pick,
  takeDamage,
  useCounter,
} from './helpers-st0109g2.ts';

const ID = 'ST02-016';
const start = () => counterG({ hand: [ID], costArea: { active: 3, rested: 3 } });

describe('ST02-016 Repel', () => {
  it('[Counter]: +4000 power during this battle (the 7000 attacker misses), then sets 1 DON!! active', () => {
    const g = start();
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    answerCount(g, 1);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 4 }); // 2 paid, 1 set back
    endCounter(g);
    expect(g.life('p1')).toBe(3);
  });

  it('the +4000 ends with the battle', () => {
    const g = start();
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    answerCount(g, 1);
    endCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Q36: may set no DON!! active', () => {
    const g = start();
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    answerCount(g, 0);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 5 });
  });

  it('without the Counter the attack lands', () => {
    const g = start();
    endCounter(g);
    takeDamage(g);
    expect(g.life('p1')).toBe(2);
  });

  it('"up to 1": the +4000 may be skipped; the attack then lands', () => {
    const g = start();
    useCounter(g, ID);
    none(g);
    answerCount(g, 0);
    endCounter(g);
    takeDamage(g);
    expect(g.life('p1')).toBe(2);
  });
});
