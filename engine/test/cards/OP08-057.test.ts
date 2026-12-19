/** OP08-057 King (Leader). */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, hand, option, payDon, pick, V } from './helpers.ts';
import { activate, mk, offeredAb } from './helpers-op08g1.ts';

const ID = 'OP08-057';
const AB = 'activate';
const start = (handCards: string[]) =>
  mk({ leader: ID, hand: handCards, deck: [V.c2, V.c3] }, { characters: [V.c5] });

describe('OP08-057 King', () => {
  it('DON!! -2, mode 1: with 5 or less cards in hand, draws 1 card', () => {
    const g = start([V.c1, V.c1, V.c1, V.c1, V.c1]);
    activate(g, g.leader('p1'), AB);
    payDon(g);
    expectDecision(g, 'choose', 'p1');
    option(g, '0');
    expect(hand(g, 'p1')).toHaveLength(6);
    expect(don(g, 'p1')).toMatchObject({ active: 8, deck: 2 });
  });

  it('mode 1 with 6 cards in hand draws nothing (the cost is still paid)', () => {
    const g = start([V.c1, V.c1, V.c1, V.c1, V.c1, V.c1]);
    activate(g, g.leader('p1'), AB);
    payDon(g);
    option(g, '0');
    expect(hand(g, 'p1')).toHaveLength(6);
    expect(don(g, 'p1').deck).toBe(2);
  });

  it("mode 2: gives up to 1 of your opponent's Characters -2 cost during this turn", () => {
    const g = start([V.c1]);
    activate(g, g.leader('p1'), AB);
    payDon(g);
    option(g, '1');
    const t = g.find('p2', 'characters', V.c5);
    pick(g, [t]);
    expect(g.card(t).cost).toBe(3);
    g.act({ type: 'endTurn' });
    expect(g.card(t).cost).toBe(5);
  });

  it('once per turn; needs 2 DON!! to return', () => {
    const g = start([V.c1]);
    activate(g, g.leader('p1'), AB);
    payDon(g);
    option(g, '0');
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
    const h = mk({ leader: ID, costArea: { active: 1, rested: 0 } });
    expect(offeredAb(h, h.leader('p1'), AB)).toBe(false);
  });
});
