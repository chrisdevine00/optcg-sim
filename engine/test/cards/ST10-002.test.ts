/** ST10-002 Monkey.D.Luffy (Leader). */
import { describe, expect, it } from 'vitest';
import { addMost, don } from './helpers.ts';
import { activate, mk, offeredAb } from './helpers-st1011g1.ts';

const ID = 'ST10-002';
const AB = 'activate';

describe('ST10-002 Monkey.D.Luffy', () => {
  it('with 0 DON!! on your field: add up to 1 DON!! from the DON!! deck and set it as active', () => {
    const g = mk({ leader: ID, costArea: { active: 0, rested: 0 } });
    activate(g, g.leader('p1'), AB);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 0, deck: 9 });
  });

  it('with 8 or more DON!! on your field: the same', () => {
    const g = mk({ leader: ID, costArea: { active: 4, rested: 4 } });
    activate(g, g.leader('p1'), AB);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 4 });
  });

  it('with 1 to 7 DON!! on your field it is not offered', () => {
    for (const n of [1, 5, 7]) {
      const g = mk({ leader: ID, costArea: { active: n, rested: 0 } });
      expect(offeredAb(g, g.leader('p1'), AB), `${n} DON!!`).toBe(false);
    }
  });

  it('QA-ST10 Q4: "0 DON!! cards on your field" counts the cost area and given DON!!', () => {
    // 1 DON!! given to a Character, none in the cost area: there is a DON!! on the field.
    const g = mk(
      { leader: ID, costArea: { active: 0, rested: 0 }, characters: [{ card: 'OP02-084', don: 1 }] },
    );
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
    // 7 in the cost area and 1 given: 8 on the field.
    const h = mk(
      { leader: ID, costArea: { active: 7, rested: 0 }, characters: [{ card: 'OP02-084', don: 1 }] },
    );
    expect(offeredAb(h, h.leader('p1'), AB)).toBe(true);
  });

  it('QA-ST10 Q3: it is an [Activate: Main], so it is not offered outside the Main Phase', () => {
    const g = mk({ leader: ID, costArea: { active: 0, rested: 0 } }, {}, { phase: 'draw' });
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });

  it('[Once Per Turn]', () => {
    const g = mk({ leader: ID, costArea: { active: 0, rested: 0 } });
    activate(g, g.leader('p1'), AB);
    addMost(g);
    // 1 DON!! on the field now: the condition fails anyway; with 8, Once Per Turn is what stops it.
    const h = mk({ leader: ID, costArea: { active: 8, rested: 0 } });
    activate(h, h.leader('p1'), AB);
    addMost(h);
    expect(offeredAb(h, h.leader('p1'), AB)).toBe(false);
  });
});
