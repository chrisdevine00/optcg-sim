/**
 * OP04-009 Super Spot-Billed Duck Troops (Character, Red, cost 2, 3000, Counter +2000,
 * {Animal}/{Alabasta}).
 * "[When Attacking] You may give your 1 active Leader -5000 power during this turn: Return this
 * Character to the owner's hand at the end of this turn."
 * Q&A (QA-OP04): usable when my active Leader's power was reduced to 0 (Yes; the Leader has -5000).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  anyOrder,
  act,
  attack,
  board,
  decline,
  decision,
  endBattleP1,
  hand,
  myTurn,
  offered,
  SC,
  side,
  trash,
} from './helpers-op04-ind-g1.ts';

const DUCK = 'OP04-009';

function game(p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(side(SC.luffy, SC.c1, { characters: [DUCK], ...p1 }), side(SC.croc, SC.mohji));
  attack(g, g.find('p1', 'characters', DUCK), g.leader('p2'));
  return g;
}

describe('OP04-009 Super Spot-Billed Duck Troops: [When Attacking] Leader -5000: return this to hand at end of turn', () => {
  it('happy path: accepted, the Leader has 0 power and this Character is still on the field right now', () => {
    const g = game();
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(g.power(g.leader('p1'))).toBe(0);
    expect(board(g, 'p1')).toEqual([DUCK]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('at the end of the turn the Character returns to the owner’s hand', () => {
    const g = game();
    accept(g);
    endBattleP1(g);
    expect(board(g, 'p1')).toEqual([DUCK]);
    act(g, { type: 'endTurn' });
    expect(board(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([DUCK]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('it returns to hand, not to the bottom of the deck or the trash', () => {
    const g = game();
    accept(g);
    endBattleP1(g);
    act(g, { type: 'endTurn' });
    expect(g.zone('p1', 'deck').map((c) => c.card)).not.toContain(DUCK);
    expect(trash(g, 'p1')).not.toContain(DUCK);
  });

  it('"you may": declined, the Character stays on the field after the turn ends', () => {
    const g = game();
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    endBattleP1(g);
    act(g, { type: 'endTurn' });
    expect(board(g, 'p1')).toEqual([DUCK]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('the cost needs an ACTIVE Leader: with a rested Leader the effect is not offered', () => {
    const g = game({ leader: { card: SC.luffy, rested: true } as never });
    expect(offered(g, 'p1')).toBe(false);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the Leader’s -5000 ends with the turn', () => {
    const g = game();
    accept(g);
    endBattleP1(g);
    act(g, { type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(decision(g)?.player).toBe('p2');
  });

  it('Q&A: with the Leader already at 0 power the effect can still be used (Leader -5000)', () => {
    const g = myTurn(side(SC.luffy, SC.c1, { characters: [DUCK, DUCK] }), side(SC.croc, SC.mohji));
    attack(g, g.find('p1', 'characters', DUCK, 0), g.leader('p2'));
    accept(g);
    endBattleP1(g);
    attack(g, g.find('p1', 'characters', DUCK, 1), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(g.power(g.leader('p1'))).toBe(-5000);
    endBattleP1(g);
    act(g, { type: 'endTurn' });
    anyOrder(g);
    expect(hand(g, 'p1')).toEqual([DUCK, DUCK]);
  });

  it('only the Character that attacked and paid returns; another Character stays', () => {
    const g = game({ characters: [DUCK, SC.c3] });
    accept(g);
    endBattleP1(g);
    act(g, { type: 'endTurn' });
    expect(board(g, 'p1')).toEqual([SC.c3]);
  });

  it('a Duck that did not attack is not returned', () => {
    const g = game({ characters: [DUCK, DUCK] });
    accept(g);
    endBattleP1(g);
    act(g, { type: 'endTurn' });
    expect(board(g, 'p1')).toEqual([DUCK]);
    expect(hand(g, 'p1')).toEqual([DUCK]);
  });
});
