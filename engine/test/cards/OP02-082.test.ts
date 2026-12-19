/** OP02-082 Byrnndi World. */
import { describe, expect, it } from 'vitest';
import { don, payDon } from './helpers.ts';
import { activate, dn, mk, offeredAb } from './helpers-op06g3.ts';

const ID = 'OP02-082';
const AB = 'activate';
const start = (active: number) => mk({ characters: [ID], costArea: dn(active) });
const me = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP02-082 Byrnndi World', () => {
  it('[Activate: Main] DON!! -8: gains +792000 power during this turn (QA-OP02 Q59: the number is right)', () => {
    const g = start(8);
    expect(g.power(me(g))).toBe(8000);
    activate(g, me(g), AB);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(10);
    expect(g.power(me(g))).toBe(800000);
  });

  it('is not offered with fewer than 8 DON!! to return', () => {
    const g = start(7);
    expect(offeredAb(g, me(g), AB)).toBe(false);
    expect(g.power(me(g))).toBe(8000);
  });

  it('DON!! given to cards count toward the 8 and the cost is paid from the whole field', () => {
    const g = start(10);
    activate(g, me(g), AB);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(8);
    expect(g.power(me(g))).toBe(800000);
  });

  it('the boost is for this turn only', () => {
    const g = start(8);
    activate(g, me(g), AB);
    payDon(g);
    g.act({ type: 'endTurn' });
    expect(g.power(me(g))).toBe(8000);
  });
});
