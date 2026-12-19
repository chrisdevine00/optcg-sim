/**
 * OP05-118 Kaido (Character, Blue, cost 10, 12000, no Counter, types Animal Kingdom Pirates / The Four Emperors).
 *
 * Card text (cards/data):
 *   "[On Play] Draw 4 cards if your opponent has 3 or less Life cards."
 *
 * Rules: the condition is checked when [On Play] resolves, on the opponent's Life count; a failed
 * condition draws nothing. The draw is exactly 4 cards (not "up to").
 */
import { describe, expect, it } from 'vitest';
import { act, fill } from '../helpers.ts';
import { kind, myTurn, side } from './kit.ts';
import { cards, SC } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const KAI = 'OP05-118';

function play(oppLife: number, p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [KAI],
      costArea: { active: 10, rested: 0 },
      deck: [SC.sai, SC.marco, SC.kingdew, SC.thatch, SC.hajrudin, ...fill(SC.mohji, 4)],
      ...p1,
    }),
    side(SC.luffy, SC.sunny, { life: fill(SC.sunny, oppLife) }),
  );
  act(g, { type: 'playCard', card: g.find('p1', 'hand', KAI) });
  return g;
}

describe('OP05-118 Kaido: [On Play] draw 4 cards if the opponent has 3 or less Life cards', () => {
  it('3 Life: draws 4 cards, the top 4 of the deck', () => {
    const g = play(3);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.sai, SC.marco, SC.kingdew, SC.thatch]);
    expect(cards(g, 'p1', 'deck')).toHaveLength(5);
  });

  it('2, 1 and 0 Life also draw 4', () => {
    for (const life of [2, 1, 0]) {
      const g = play(life);
      expect(cards(g, 'p1', 'hand')).toHaveLength(4);
    }
  });

  it('4 Life: the condition fails, nothing is drawn', () => {
    const g = play(4);
    expect(cards(g, 'p1', 'hand')).toEqual([]);
    expect(cards(g, 'p1', 'deck')).toHaveLength(9);
  });

  it('5 Life: nothing is drawn', () => {
    const g = play(5);
    expect(cards(g, 'p1', 'hand')).toEqual([]);
  });

  it("it is my opponent's Life that counts, not mine (my Life 1, theirs 4: no draw)", () => {
    const g = play(4, { life: fill(SC.mohji, 1) });
    expect(cards(g, 'p1', 'hand')).toEqual([]);
  });

  it("it is my opponent's Life that counts (my Life 5, theirs 3: draws)", () => {
    const g = play(3, { life: fill(SC.mohji, 5) });
    expect(cards(g, 'p1', 'hand')).toHaveLength(4);
  });

  it('no decision is asked: the effect is automatic and the game returns to Main', () => {
    const g = play(3);
    expect(kind(g)).toBe('main');
  });

  it('Kaido stays on the field with 12000 power', () => {
    const g = play(3);
    const k = g.find('p1', 'characters', KAI);
    expect(g.power(k)).toBe(12000);
  });

  it('a deck of exactly 4 cards is drawn out completely', () => {
    const g = play(3, { deck: [SC.sai, SC.marco, SC.kingdew, SC.thatch] });
    expect(cards(g, 'p1', 'hand')).toHaveLength(4);
    expect(cards(g, 'p1', 'deck')).toHaveLength(0);
  });
});
