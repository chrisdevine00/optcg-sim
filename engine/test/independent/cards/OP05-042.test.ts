/**
 * OP05-042 Issho (Character, Blue, cost 6, 6000, Counter +1000, Navy).
 *
 * Card text: "[On Play] Up to 1 of your opponent's Characters with a cost of 7 or less cannot attack
 * until the start of your next turn."
 */
import { describe, expect, it } from 'vitest';
import {
  attackers,
  canAttackAny,
  choose,
  choiceCards,
  chooseNone,
  endTurn,
  kind,
  LD,
  mine,
  playCard,
  throughOpponentTurn,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-042';

function game(oppChars: string[]): TestGame {
  const g = mine(LD.kid, { hand: [ME] }, { characters: oppChars });
  playCard(g, ME);
  return g;
}

describe('OP05-042 Issho: [On Play] a cost <=7 opposing Character cannot attack until the start of my next turn', () => {
  it('happy path: the chosen Character cannot attack on the opponent’s turn, others can', () => {
    const g = game([V.c7, V.c4]);
    choose(g, [g.find('p2', 'characters', V.c7)]);
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(canAttackAny(g, g.find('p2', 'characters', V.c7))).toBe(false);
    expect(canAttackAny(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('cost 7 is offered; a cost-8 Character is not', () => {
    const g = game([V.c7, V.c8]);
    expect(choiceCards(g)).toEqual([V.c7]);
  });

  it('"up to 1": choosing nobody locks nobody', () => {
    const g = game([V.c4]);
    chooseNone(g);
    endTurn(g);
    expect(canAttackAny(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('"up to 1": with two eligible Characters only the chosen one is locked', () => {
    const g = game([V.c5, V.c4]);
    choose(g, [g.find('p2', 'characters', V.c5)]);
    endTurn(g);
    expect(attackers(g)).toContain(g.find('p2', 'characters', V.c4));
    expect(attackers(g)).not.toContain(g.find('p2', 'characters', V.c5));
  });

  it('the opposing Leader is not a target: it can still attack', () => {
    const g = game([V.c4]);
    choose(g, [g.find('p2', 'characters', V.c4)]);
    endTurn(g);
    expect(canAttackAny(g, g.leader('p2'))).toBe(true);
  });

  it('"until the start of your next turn": the lock covers the opponent’s next turn and then ends', () => {
    const g = game([V.c4]);
    choose(g, [g.find('p2', 'characters', V.c4)]);
    throughOpponentTurn(g);
    // Now my next turn: the lock has ended; end it and the opponent can attack again.
    endTurn(g);
    expect(canAttackAny(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('the lock does not stop the Character from blocking on my turn: only attacking', () => {
    const g = game([V.c4]);
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).cannotAttack).toBe(true);
  });

  it('a rested target is also legal (the lock is simply carried)', () => {
    const g = mine(LD.kid, { hand: [ME] }, { characters: [{ card: V.c4, rested: true }] });
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([V.c4]);
  });

  it('it only affects the opponent’s Characters: my own Characters are not offered', () => {
    const g = mine(LD.kid, { hand: [ME], characters: [V.c1] }, { characters: [V.c4] });
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([V.c4]);
  });
});
