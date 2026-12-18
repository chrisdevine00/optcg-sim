/**
 * OP08-013 Robson (Character, Red, cost 3, 4000, Counter +1000, types Animal / Drum Kingdom).
 *
 * Card text (cards/data):
 *   "[DON!! x2] This Character gains [Rush]. (This card can attack on the turn in which it is played.)"
 *
 * Rules: [DON!! x2] is a condition: 2 or more DON!! given to this card (CR 8-3-2-5?); [Rush] lets a
 * Character attack the turn it is played (CR 10-1-? / 3-7-4); without it a Character played this turn
 * cannot attack. The keyword exists only while the condition holds.
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import { canAttackAny, kind } from './kit.ts';
import { myTurn, RED, SC, side } from './helpers-op08-ind-g1.ts';
import type { CardPlacement } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const ROBSON = 'OP08-013';

function fresh(don: number, extra: Partial<CardPlacement> = {}): TestGame {
  return myTurn(
    side(SC.luffy, RED, {
      characters: [{ card: ROBSON, don, playedThisTurn: true, ...extra }],
      costArea: { active: 3, rested: 0 },
    }),
    side(SC.crocodile, 'OP02-060', { characters: [{ card: SC.sai, rested: true }] }),
  );
}

const robson = (g: TestGame) => g.find('p1', 'characters', ROBSON);

describe('OP08-013 Robson: [DON!! x2] gains [Rush]', () => {
  it('with 2 DON!! given, a Robson played this turn can attack the Leader', () => {
    const g = fresh(2);
    expect(canAttackAny(g, robson(g))).toBe(true);
  });

  it('with 2 DON!! given it shows the [Rush] keyword', () => {
    const g = fresh(2);
    expect(g.card(robson(g)).keywords).toContain('Rush');
  });

  it('with no DON!! given a Robson played this turn cannot attack', () => {
    const g = fresh(0);
    expect(canAttackAny(g, robson(g))).toBe(false);
    expect(g.card(robson(g)).keywords).not.toContain('Rush');
  });

  it('with only 1 DON!! given the condition is not met: it cannot attack', () => {
    const g = fresh(1);
    expect(canAttackAny(g, robson(g))).toBe(false);
    expect(g.card(robson(g)).keywords).not.toContain('Rush');
  });

  it('with 3 DON!! given ("x2" is a minimum) it still has [Rush]', () => {
    const g = fresh(3);
    expect(canAttackAny(g, robson(g))).toBe(true);
  });

  it('played from hand, then given 2 DON!! the same turn, it can attack', () => {
    const g = myTurn(
      side(SC.luffy, RED, { hand: [ROBSON], costArea: { active: 5, rested: 0 } }),
      side(SC.crocodile, 'OP02-060'),
    );
    play(g, g.find('p1', 'hand', ROBSON));
    expect(canAttackAny(g, robson(g))).toBe(false);
    act(g, { type: 'giveDon', target: robson(g) });
    expect(canAttackAny(g, robson(g))).toBe(false);
    act(g, { type: 'giveDon', target: robson(g) });
    expect(canAttackAny(g, robson(g))).toBe(true);
    expect(kind(g)).toBe('main');
  });

  it('it may also attack an opposing rested Character with [Rush]', () => {
    const g = fresh(2);
    const targets = g
      .legal()
      .flatMap((a) => (a.type === 'attack' && a.attacker === robson(g) ? [a.target] : []));
    expect(targets).toContain(g.find('p2', 'characters', SC.sai));
    expect(targets).toContain(g.leader('p2'));
  });

  it('a Robson that was not played this turn attacks without DON!! (baseline)', () => {
    const g = myTurn(side(SC.luffy, RED, { characters: [ROBSON] }), side(SC.crocodile, 'OP02-060'));
    expect(canAttackAny(g, robson(g))).toBe(true);
  });
});
