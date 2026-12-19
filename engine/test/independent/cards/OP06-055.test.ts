/**
 * OP06-055 Monkey.D.Garp (Character, Blue, cost 5, 7000, no Counter, type Navy).
 *
 * Card text: "[DON!! x2][When Attacking] If you have 4 or less cards in your hand, your opponent
 * cannot activate [Blocker] during this battle."
 *
 * Rules: [DON!! x2] needs 2 or more DON!! given (CR 8-3-2-5); [When Attacking] triggers on the
 * attack declaration; the "if" is read when it resolves; the restriction lasts for this battle.
 * Scenery: OP01-039 Killer (Green, cost 2, 2000, [Blocker]).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passBlock, passCounter } from '../helpers.ts';
import { kind } from './kit.ts';
import { myTurn, SC, side } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const GARP = 'OP06-055';
const H = (n: number) => Array.from({ length: n }, () => SC.sunny);

function game(don: number, hand: string[], p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, { hand, characters: [{ card: GARP, don }, SC.c5], ...p1 }),
    side(SC.croc, SC.c1, { characters: [SC.killer] }),
  );
  attack(g, g.find('p1', 'characters', GARP), g.leader('p2'));
  return g;
}

describe('OP06-055 Garp: [DON!! x2] [When Attacking] with 4 or less cards in hand, the opponent cannot activate [Blocker] this battle', () => {
  it('happy path: 2 DON!! and 4 cards in hand: the opponent has no block', () => {
    const g = game(2, H(4));
    expect(blockers(g)).toEqual([]);
  });

  it('with 0 cards in hand it works too', () => {
    const g = game(2, []);
    expect(blockers(g)).toEqual([]);
  });

  it('with 5 cards in hand the opponent may block', () => {
    const g = game(2, H(5));
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.killer)]);
    passBlock(g);
  });

  it('with only 1 DON!! given the opponent may block', () => {
    const g = game(1, H(2));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.killer)]);
    passBlock(g);
  });

  it('with no DON!! given the opponent may block', () => {
    const g = game(0, H(2));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.killer)]);
    passBlock(g);
  });

  it('with 3 DON!! given it still works ("x2" is 2 or more)', () => {
    const g = game(3, H(2));
    expect(blockers(g)).toEqual([]);
  });

  it('the attack then goes through: Life is damaged because no block was possible', () => {
    const g = game(2, H(2));
    passBlock(g);
    act(g, { type: 'endCounter' });
    passCounter(g);
    expect(g.life('p2')).toBe(3);
  });

  it('the restriction is for this battle only: another attacker may be blocked afterwards', () => {
    const g = game(2, H(2));
    passBlock(g);
    act(g, { type: 'endCounter' });
    passCounter(g);
    attack(g, g.find('p1', 'characters', SC.c5), g.leader('p2'));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.killer)]);
    passBlock(g);
  });

  it("only Garp's attack is affected: a rested Killer is not the point, an active one is simply barred", () => {
    const g = game(2, H(4));
    expect(g.card(g.find('p2', 'characters', SC.killer)).rested).toBe(false);
    expect(blockers(g)).toEqual([]);
  });
});
