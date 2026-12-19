/** ST12-001 Roronoa Zoro & Sanji (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, none, pick, V } from './helpers.ts';
import { attack, canPick, mk } from './helpers-st1214g2.ts';

const ID = 'ST12-001';
const start = (don: number, chars: (string | { card: string; rested?: boolean; don?: number })[]) =>
  mk({ leader: { card: ID, don }, characters: chars });

describe('ST12-001 Roronoa Zoro & Sanji', () => {
  it('[DON!! x1][When Attacking]: return a cost-2+ Character to the hand: set up to 1 Character with 7000 power or less as active', () => {
    const g = start(1, [V.c3, { card: V.c5, rested: true }, { card: V.c7, rested: true }]);
    attack(g, g.leader('p1'));
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(canPick(g, g.find('p1', 'characters', V.c5))).toBe(true); // 7000
    expect(canPick(g, g.find('p1', 'characters', V.c7))).toBe(false); // 9000
    pick(g, [g.find('p1', 'characters', V.c5)]);
    expect(g.card(g.find('p1', 'characters', V.c5)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', V.c7)).rested).toBe(true);
  });

  it('QA-ST12 Q1: the 7000 limit is current power: a base-7000 Character with a DON!! card given cannot be set active', () => {
    const g = start(1, [V.c3, { card: V.c5, rested: true, don: 1 }]);
    attack(g, g.leader('p1'));
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c5))).toBe(8000);
    expect(canPick(g, g.find('p1', 'characters', V.c5))).toBe(false);
    // No eligible target: no prompt, the battle goes on.
    expectDecision(g, 'block', 'p2');
    expect(g.card(g.find('p1', 'characters', V.c5)).rested).toBe(true);
  });

  it('the cost may be declined: nothing returns, nothing is set active', () => {
    const g = start(1, [V.c3, { card: V.c5, rested: true }]);
    attack(g, g.leader('p1'));
    decline(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', V.c5)).rested).toBe(true);
  });

  it('"up to 1": may set nothing active after paying the cost', () => {
    const g = start(1, [V.c3, { card: V.c5, rested: true }]);
    attack(g, g.leader('p1'));
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(g.card(g.find('p1', 'characters', V.c5)).rested).toBe(true);
  });

  it('does not fire without a DON!! card given, or with only a cost-1 Character to return', () => {
    const g = start(0, [V.c3]);
    attack(g, g.leader('p1'));
    expect(dec(g)?.kind).not.toBe('optional');
    const h = start(1, [V.c1]);
    attack(h, h.leader('p1'));
    expect(dec(h)?.kind).not.toBe('optional');
    expectDecision(h, 'block', 'p2');
  });
});
