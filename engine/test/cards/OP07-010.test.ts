/** OP07-010 Baccarat. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  BLUE,
  dec,
  decline,
  expectDecision,
  finishBattle,
  hand,
  p2Attacks,
  pick,
  trash,
  V,
} from './helpers-op07g2.ts';

const ID = 'OP07-010';
const oppAttack = (p1: Record<string, unknown> = {}) =>
  p2Attacks({ leader: 'ST01-001', characters: [ID, V.c1], hand: [BLUE, V.c2], ...p1 }, V.c4, [
    V.c4,
    V.c5,
  ]);

describe('OP07-010 Baccarat', () => {
  it("[On Your Opponent's Attack] [Once Per Turn]: trash 1 card from your hand: +2000 power to your Leader or a Character during this battle", () => {
    const g = oppAttack();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(trash(g, 'p1')).toEqual([BLUE]);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    finishBattle(g);
    expect(g.power(g.leader('p1'))).toBe(5000); // the battle ended
  });

  it('can boost a Character, Baccarat herself included', () => {
    const g = oppAttack();
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    pick(g, [at(g, 'p1', 'characters', ID)]);
    expect(g.power(at(g, 'p1', 'characters', ID))).toBe(6000);
  });

  it('"you may": declining trashes nothing', () => {
    const g = oppAttack();
    decline(g);
    expect(trash(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toHaveLength(2);
    expectDecision(g, 'block', 'p1');
  });

  it('with an empty hand the cost cannot be paid', () => {
    const g = oppAttack({ hand: [] });
    if (dec(g)?.kind === 'optional')
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('is Once Per Turn: a second attack the same turn does not offer it again', () => {
    const g = oppAttack();
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    pick(g, [g.leader('p1')]);
    finishBattle(g);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c5), target: g.leader('p1') });
    expect(dec(g)?.kind).toBe('block');
  });
});
