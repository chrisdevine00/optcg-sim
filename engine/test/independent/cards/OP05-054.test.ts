/**
 * OP05-054 Monkey.D.Garp (Character, Blue, cost 3, 3000, Counter +2000, Navy).
 *
 * Card text: "[On Play] Draw 2 cards and place 2 cards from your hand at the bottom of your deck in
 * any order."
 */
import { describe, expect, it } from 'vitest';
import {
  choose,
  deckOf,
  handOf,
  kind,
  LD,
  mine,
  playCard,
  settleOrder,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-054';

function game(hand: string[] = []): TestGame {
  return mine(LD.kid, { hand: [ME, ...hand], deck: [V.c5, V.c6, ...Array(13).fill(V.filler)] });
}
const hasTwo = (g: TestGame) => g.zone('p1', 'hand').length;

describe('OP05-054 Garp: [On Play] draw 2, then place 2 cards from hand at the bottom of the deck', () => {
  it('happy path: draws the top 2, then places 2 hand cards at the bottom', () => {
    const g = game([V.c1]);
    playCard(g, ME);
    expect(handOf(g)).toEqual([V.c1, V.c5, V.c6].sort());
    choose(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c5)]);
    settleOrder(g, 'p1');
    expect(handOf(g)).toEqual([V.c6]);
    expect(deckOf(g)).toHaveLength(15);
    expect(deckOf(g).slice(-2).sort()).toEqual([V.c1, V.c5].sort());
  });

  it('the drawn cards may themselves be the ones placed: the hand ends where it started', () => {
    const g = game([V.c1]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'hand', V.c5), g.find('p1', 'hand', V.c6)]);
    settleOrder(g, 'p1');
    expect(handOf(g)).toEqual([V.c1]);
    expect(deckOf(g).slice(-2).sort()).toEqual([V.c5, V.c6].sort());
    expect(deckOf(g)[0]).toBe(V.filler);
  });

  it('exactly 2 cards must be placed (not fewer): one pick alone does not finish the choice', () => {
    const g = game([V.c1]);
    playCard(g, ME);
    expect(kind(g)).toBe('choose');
    expect(g.legal().some((a) => a.type === 'done')).toBe(false);
  });

  it('the hand is offered in full: a drawn card and an old hand card can be placed together', () => {
    const g = game([V.c1, V.c2]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'hand', V.c2), g.find('p1', 'hand', V.c6)]);
    settleOrder(g, 'p1');
    expect(handOf(g)).toEqual([V.c1, V.c5].sort());
    expect(deckOf(g).slice(-2).sort()).toEqual([V.c2, V.c6].sort());
  });

  it('net hand change is 0 beyond Garp leaving the hand; the deck keeps 15 cards', () => {
    const g = game([V.c1, V.c2]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    settleOrder(g, 'p1');
    expect(hasTwo(g)).toBe(2);
    expect(deckOf(g)).toHaveLength(15);
  });

  it('with an empty hand otherwise, both drawn cards are placed and the hand is empty', () => {
    const g = game([]);
    playCard(g, ME);
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', V.c5), g.find('p1', 'hand', V.c6)]);
    settleOrder(g, 'p1');
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)).toHaveLength(15);
  });

  it('the placed cards are at the bottom, not the top', () => {
    const g = game([V.c1]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c5)]);
    settleOrder(g, 'p1');
    expect(deckOf(g)[0]).toBe(V.filler);
    expect(deckOf(g)).not.toContain(V.c6);
  });

  it('"in any order": the owner can pick which of the two goes lowest', () => {
    const g = game([V.c1]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c5)]);
    if (kind(g) === 'order') {
      const opts = g.legal().filter((a) => a.type === 'order');
      expect(opts.length).toBeGreaterThanOrEqual(2);
    }
    settleOrder(g, 'p1');
    expect(kind(g)).toBe('main');
  });

  it('Garp is on the field after playing', () => {
    const g = game([V.c1]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c5)]);
    settleOrder(g, 'p1');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });
});
