/** OP08-058 Charlotte Pudding (Leader). */
import { describe, expect, it } from 'vitest';
import { addMost, dec, don, expectDecision, V } from './helpers.ts';
import { attackLeader, mk } from './helpers-op08g1.ts';

const ID = 'OP08-058';
const life = (faces: boolean[]) => faces.map((f) => ({ card: V.c1, faceUp: f }));
const start = (faces: boolean[]) =>
  mk({ leader: ID, life: life(faces), costArea: { active: 5, rested: 0 } });

describe('OP08-058 Charlotte Pudding', () => {
  it('[When Attacking]: turns the top 2 Life cards face-up, then adds 1 DON!! rested', () => {
    const g = start([false, false, false]);
    attackLeader(g, g.leader('p1'));
    expectDecision(g, 'optional', 'p1');
    g.act({ type: 'optional', accept: true });
    addMost(g);
    const l = g.zone('p1', 'life');
    expect(l.map((c) => c.faceUp)).toEqual([true, true, false]);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 1 });
  });

  it('is optional: declining turns nothing and adds no DON!!', () => {
    const g = start([false, false, false]);
    attackLeader(g, g.leader('p1'));
    g.act({ type: 'optional', accept: false });
    expect(g.zone('p1', 'life').every((c) => !c.faceUp)).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 0 });
  });

  it('QA-OP08 Q15: the top 2 must both be face-down, else the cost cannot be paid', () => {
    const g = start([true, false, false]);
    attackLeader(g, g.leader('p1'));
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p1').rested).toBe(0);
    expect(g.zone('p1', 'life').map((c) => c.faceUp)).toEqual([true, false, false]);
  });

  it('cannot be paid with only 1 Life card', () => {
    const g = start([false]);
    attackLeader(g, g.leader('p1'));
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p1').rested).toBe(0);
  });
});
