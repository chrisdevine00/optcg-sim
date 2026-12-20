/** ST04-001 Kaido (Leader). */
import { describe, expect, it } from 'vitest';
import {
  accept,
  activate,
  dec,
  decline,
  don,
  mk,
  offeredAb,
  payDon,
  trash,
  V,
} from './helpers-st0109g2.ts';

const ID = 'ST04-001';
const A = 'activate';
const TRIG = 'ST03-013'; // has a [Trigger]

const start = (life: string[], costArea = { active: 10, rested: 0 }) =>
  mk({ leader: ID, costArea }, { life });

describe('ST04-001 Kaido', () => {
  it("[Activate: Main] DON!! -7: trashes up to 1 of the opponent's Life cards (the top one)", () => {
    const g = start([V.c1, V.c2, V.c3]);
    activate(g, g.leader('p1'), A);
    payDon(g);
    accept(g);
    expect(g.life('p2')).toBe(2);
    expect(trash(g, 'p2')).toEqual([V.c1]);
    expect(don(g, 'p1')).toMatchObject({ deck: 7, active: 3 });
  });

  it('the Life card is trashed, not dealt as damage: its [Trigger] does not activate', () => {
    const g = start([TRIG, V.c2, V.c3]);
    activate(g, g.leader('p1'), A);
    payDon(g);
    accept(g);
    expect(trash(g, 'p2')).toEqual([TRIG]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('"up to 1": may trash none; the DON!! -7 is still paid', () => {
    const g = start([V.c1, V.c2, V.c3]);
    activate(g, g.leader('p1'), A);
    payDon(g);
    decline(g);
    expect(g.life('p2')).toBe(3);
    expect(don(g, 'p1').deck).toBe(7);
  });

  it('with no Life cards nothing happens (Q55): the cost is still paid', () => {
    const g = start([]);
    activate(g, g.leader('p1'), A);
    payDon(g);
    expect(trash(g, 'p2')).toEqual([]);
    expect(don(g, 'p1').deck).toBe(7);
  });

  it('is Once Per Turn', () => {
    const g = start([V.c1, V.c2, V.c3], { active: 10, rested: 0 });
    activate(g, g.leader('p1'), A);
    payDon(g);
    expect(offeredAb(g, g.leader('p1'), A)).toBe(false);
  });

  it('is not offered with fewer than 7 DON!! on the field', () => {
    const g = start([V.c1, V.c2, V.c3], { active: 6, rested: 0 });
    expect(offeredAb(g, g.leader('p1'), A)).toBe(false);
    const h = start([V.c1, V.c2, V.c3], { active: 7, rested: 0 });
    expect(offeredAb(h, h.leader('p1'), A)).toBe(true);
  });
});
