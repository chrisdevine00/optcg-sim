/** OP01-102 Jack. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  BLUE,
  decline,
  don,
  expectDecision,
  hand,
  payDon,
  pick,
  PURPLE,
  trash,
  V,
} from './helpers.ts';
import { dn, mk } from './helpers-op06g3.ts';

const ID = 'OP01-102';
const start = (p2hand: string[] = [BLUE, PURPLE, V.c2]) =>
  mk({ characters: [ID], costArea: dn(5) }, { hand: p2hand });
const attack = (g: ReturnType<typeof start>) =>
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });

describe('OP01-102 Jack', () => {
  it('[When Attacking] DON!! -1: the opponent trashes 1 card from their hand, their choice', () => {
    const g = start();
    attack(g);
    accept(g);
    payDon(g);
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c2)]);
    expect(trash(g, 'p2')).toEqual([V.c2]);
    expect(hand(g, 'p2')).toEqual([BLUE, PURPLE]);
    expect(don(g, 'p1').deck).toBe(6);
  });

  it('QA-OP01 Q84: the DON!! -1 may be declined; nothing is trashed', () => {
    const g = start();
    attack(g);
    decline(g);
    expect(hand(g, 'p2')).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(5);
    expectDecision(g, 'block', 'p2');
  });

  it('with a single card in hand the opponent still trashes it', () => {
    const g = start([BLUE]);
    attack(g);
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'hand', BLUE)]);
    expect(trash(g, 'p2')).toEqual([BLUE]);
    expectDecision(g, 'block', 'p2');
  });

  it('with an empty opposing hand the cost may still be paid, nothing is trashed', () => {
    const g = start([]);
    attack(g);
    accept(g);
    payDon(g);
    expect(trash(g, 'p2')).toEqual([]);
    expect(don(g, 'p1').deck).toBe(6);
    expectDecision(g, 'block', 'p2');
  });
});
