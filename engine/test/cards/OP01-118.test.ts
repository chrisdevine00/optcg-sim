/** OP01-118 Ulti-Mortar. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  addMost,
  decline,
  don,
  expectDecision,
  hand,
  none,
  payDon,
  pick,
  PURPLE,
  V,
  BLUE,
} from './helpers.ts';
import { counterStep, useCounter } from './helpers-op08g2.ts';
import { damageWith } from './triggers.ts';

const ID = 'OP01-118';
const start = (extra = {}) =>
  counterStep({ hand: [ID], deck: [V.c1, V.c2, BLUE, PURPLE], characters: [V.c1], ...extra });

describe('OP01-118 Ulti-Mortar', () => {
  it('[Counter] DON!! -2: +2000 to your Leader during the battle, then draw 1', () => {
    const g = start();
    const before = don(g, 'p1');
    useCounter(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000 + 2000);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(don(g, 'p1').deck).toBe(before.deck + 2);
  });

  it('it can boost a Character instead', () => {
    const g = start();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000 + 2000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('QA-OP01 Q97: the draw is mandatory even when nobody is boosted', () => {
    const g = start();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('declining the DON!! -2 gives neither the boost nor the draw', () => {
    const g = start();
    const before = don(g, 'p1');
    useCounter(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(don(g, 'p1').deck).toBe(before.deck);
  });

  it('[Trigger] adds up to 1 DON!! from the DON!! deck as active', () => {
    const g = damageWith(ID, { donDeck: 10 });
    g.act({ type: 'trigger', activate: true });
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 0, deck: 9 });
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
    expectDecision(g, 'main', 'p2');
  });
});
