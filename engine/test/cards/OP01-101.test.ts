/** OP01-101 Sasaki. */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  addMost,
  BLUE,
  decline,
  don,
  dec,
  expectDecision,
  hand,
  pick,
  PURPLE,
  trash,
} from './helpers.ts';
import { dn, mk } from './helpers-op06g3.ts';

const ID = 'OP01-101';
const start = (p1: Partial<PlayerSpec> = {}, given = 1) =>
  mk({ characters: [{ card: ID, don: given }], hand: [BLUE, PURPLE], costArea: dn(5, 2), ...p1 });
const attack = (g: ReturnType<typeof start>) =>
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });

describe('OP01-101 Sasaki', () => {
  it('[DON!! x1][When Attacking] trash 1 card from hand: add 1 rested DON!! from the DON!! deck', () => {
    const g = start();
    const before = don(g, 'p1');
    attack(g);
    accept(g);
    pick(g, [g.find('p1', 'hand', PURPLE)]);
    addMost(g);
    expect(trash(g, 'p1')).toEqual([PURPLE]);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(don(g, 'p1')).toMatchObject({ rested: before.rested + 1, deck: before.deck - 1 });
  });

  it('the cost is optional (QA-OP01 Q82 follow-up): declined, nothing is trashed or added', () => {
    const g = start();
    const before = don(g, 'p1');
    attack(g);
    decline(g);
    expect(hand(g, 'p1')).toEqual([BLUE, PURPLE]);
    expect(don(g, 'p1')).toMatchObject({ rested: before.rested, deck: before.deck });
    expectDecision(g, 'block', 'p2');
  });

  it('QA-OP01 Q82: with an empty hand the attack still happens, the cost cannot be paid', () => {
    const g = start({ hand: [] });
    attack(g);
    // The cost is offered but cannot be paid: the only way on is to decline.
    expect(expectDecision(g, 'optional', 'p1').prompt).toMatch(/can't pay/);
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    decline(g);
    expectDecision(g, 'block', 'p2');
  });

  it('QA-OP01 Q83: the cost can be paid with an empty DON!! deck (nothing is added)', () => {
    const g = start({ costArea: dn(9) });
    expect(don(g, 'p1').deck).toBe(0);
    attack(g);
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(trash(g, 'p1')).toEqual([BLUE]);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(don(g, 'p1').deck).toBe(0);
  });

  it('without a DON!! given the ability does not trigger', () => {
    const g = start({}, 0);
    attack(g);
    expectDecision(g, 'block', 'p2');
    expect(hand(g, 'p1')).toEqual([BLUE, PURPLE]);
  });
});
