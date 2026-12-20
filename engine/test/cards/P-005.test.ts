/** P-005 Kaido. */
import { describe, expect, it } from 'vitest';
import { activate, dn, mk, offeredAb } from './helpers-st0109g6.ts';
import { don, payDon } from './helpers.ts';

const ID = 'P-005';
const AB = 'activate';
const start = (active: number) => mk({ characters: [ID], costArea: dn(active) });
const me = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);
const banish = (g: ReturnType<typeof start>) =>
  g.card(me(g)).keywords.filter((k) => k === 'Banish');

describe('P-005 Kaido', () => {
  it('[Activate: Main] DON!! -2: gains [Banish] during this turn', () => {
    const g = start(5);
    expect(banish(g)).toHaveLength(0);
    activate(g, me(g), AB);
    payDon(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(7);
    expect(banish(g).length).toBeGreaterThan(0);
  });

  it('is not offered with fewer than 2 DON!! on the field', () => {
    const g = start(1);
    expect(offeredAb(g, me(g), AB)).toBe(false);
  });

  it('QA-PROMO Q4: may be activated again in the same turn (no [Once Per Turn])', () => {
    const g = start(6);
    activate(g, me(g), AB);
    payDon(g);
    payDon(g);
    expect(offeredAb(g, me(g), AB)).toBe(true);
    activate(g, me(g), AB);
    payDon(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(8);
    expect(banish(g).length).toBeGreaterThan(0);
  });

  it('the [Banish] ends with the turn', () => {
    const g = start(5);
    activate(g, me(g), AB);
    payDon(g);
    payDon(g);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(banish(g)).toHaveLength(0);
  });
});
