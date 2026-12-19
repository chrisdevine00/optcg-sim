/** OP05-060 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { activate, addMost, don, mk, offeredAb, V } from './helpers-op05g3.ts';

const ID = 'OP05-060';
const start = (active: number, rested = 0, life = [V.c1, V.c2, V.c3]) =>
  mk({ leader: ID, life, costArea: { active, rested } });

describe('OP05-060 Monkey.D.Luffy', () => {
  it('[Activate: Main] [Once Per Turn]: Life to hand, then with 3 or more DON!! adds 1 DON!! active', () => {
    const g = start(3);
    activate(g, g.leader('p1'), 'activate');
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([V.c1]);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 4 });
  });
  it('with 0 DON!! on the field it adds 1 as well (reading R7: read after the cost)', () => {
    const g = start(0);
    activate(g, g.leader('p1'), 'activate');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1 });
  });
  it('with 1 or 2 DON!! the Life cost is paid and nothing is added', () => {
    const g = start(2);
    activate(g, g.leader('p1'), 'activate');
    expect(g.life('p1')).toBe(2);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
  });
  it('once per turn', () => {
    const g = start(3);
    activate(g, g.leader('p1'), 'activate');
    expect(offeredAb(g, g.leader('p1'), 'activate')).toBe(false);
  });
  it('with no Life the cost cannot be paid', () => {
    const g = start(3, 0, []);
    expect(offeredAb(g, g.leader('p1'), 'activate')).toBe(false);
  });
});
