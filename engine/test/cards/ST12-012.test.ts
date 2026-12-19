/** ST12-012 Charlotte Pudding. */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, hand, V } from './helpers.ts';
import { activate, mk, offeredAb, zoneIds } from './helpers-st1214g2.ts';

const ID = 'ST12-012';

describe('ST12-012 Charlotte Pudding', () => {
  it("[Activate: Main]: returns this Character to the owner's hand", () => {
    const g = mk({ characters: [ID, V.c3] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([V.c3]);
    expectDecision(g, 'main', 'p1');
  });

  it('has no cost and no Once Per Turn: it can be played again and activated again', () => {
    const g = mk({ characters: [ID] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    g.act({ type: 'playCard', card: g.find('p1', 'hand', ID) });
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('is offered while rested (no rest cost)', () => {
    const g = mk({ characters: [{ card: ID, rested: true }] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(true);
  });

  it('its given DON!! return to the cost area rested', () => {
    const g = mk({ characters: [{ card: ID, don: 2 }] });
    const before = don(g, 'p1');
    activate(g, g.find('p1', 'characters', ID), 'activate');
    const after = don(g, 'p1');
    expect(after.rested).toBe(before.rested + 2);
    expect(after.active).toBe(before.active);
  });
});
