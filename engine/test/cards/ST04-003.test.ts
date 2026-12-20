/** ST04-003 Kaido. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  canPick,
  don,
  mk,
  none,
  payDon,
  pick,
  play,
  V,
} from './helpers-st0109g2.ts';

const ID = 'ST04-003';
const start = (costArea = { active: 10, rested: 0 }) =>
  mk({ hand: [ID], costArea }, { characters: [V.c6, V.c7, V.c2] });

describe('ST04-003 Kaido', () => {
  it("[On Play] DON!! -5: K.O.s up to 1 of the opponent's Characters with a cost of 6 or less, and gains [Rush]", () => {
    const g = start();
    const me = play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(don(g, 'p1').deck).toBe(5);
    expect(g.card(me).keywords).toContain('Rush');
  });

  it("Q57: gains [Rush] even when no Character is K.O.'d", () => {
    const g = start();
    const me = play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(g.card(me).keywords).toContain('Rush');
  });

  it('reading: declining the optional DON!! -5 gives neither the K.O. nor [Rush]', () => {
    const g = start();
    const me = play(g, ID);
    decline(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(g.card(me).keywords).not.toContain('Rush');
    expect(don(g, 'p1').deck).toBe(0); // nothing returned
  });

  it('[Rush] lasts this turn only', () => {
    const g = start();
    const me = play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.card(me).keywords).not.toContain('Rush');
  });

  it('only opposing Characters can be K.O.d (not your own, not a Leader)', () => {
    const g = mk({ hand: [ID], characters: [V.c2] }, { characters: [V.c2] });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });

  it('with no DON!! left after paying 9 the cost is not payable: nothing happens', () => {
    const g = start({ active: 9, rested: 0 });
    const me = play(g, ID);
    expect(g.card(me).keywords).not.toContain('Rush');
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
});
