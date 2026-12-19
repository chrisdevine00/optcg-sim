/**
 * OP05-050 Hina (Character, Blue, cost 3, 4000, Counter +1000, Navy).
 *
 * Card text: "[On Play] Draw 1 card if you have 5 or less cards in your hand."
 *
 * The hand is counted when the effect resolves: Hina has left the hand by then.
 */
import { describe, expect, it } from 'vitest';
import { deckOf, handOf, kind, LD, mine, playCard, V } from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-050';

/** Hina plus `others` other cards in hand; the top of the deck is Kingdew. */
function game(others: number): TestGame {
  return mine(LD.kid, {
    hand: [ME, ...Array.from({ length: others }, () => V.c1)],
    deck: [V.c5, ...Array(14).fill(V.filler)],
  });
}

describe('OP05-050 Hina: [On Play] draw 1 if you have 5 or less cards in hand', () => {
  it('happy path: with 2 other cards in hand she draws 1', () => {
    const g = game(2);
    playCard(g, ME);
    expect(handOf(g)).toEqual([V.c1, V.c1, V.c5].sort());
    expect(deckOf(g)).toHaveLength(14);
  });

  it('with an otherwise empty hand she draws 1', () => {
    const g = game(0);
    playCard(g, ME);
    expect(handOf(g)).toEqual([V.c5]);
  });

  it('boundary: 5 cards left in hand after playing her: she draws (hand 6)', () => {
    const g = game(5);
    playCard(g, ME);
    expect(handOf(g)).toHaveLength(6);
    expect(handOf(g)).toContain(V.c5);
  });

  it('boundary: 6 cards left in hand after playing her: she does not draw', () => {
    const g = game(6);
    playCard(g, ME);
    expect(handOf(g)).toHaveLength(6);
    expect(handOf(g)).not.toContain(V.c5);
    expect(deckOf(g)[0]).toBe(V.c5);
  });

  it('with 7 other cards in hand she does not draw', () => {
    const g = game(7);
    playCard(g, ME);
    expect(deckOf(g)).toHaveLength(15);
  });

  it('it draws exactly 1 card, never more', () => {
    const g = game(1);
    playCard(g, ME);
    expect(deckOf(g)).toHaveLength(14);
    expect(handOf(g)).toHaveLength(2);
  });

  it('no decision is asked: the effect resolves and play returns to the Main Phase', () => {
    const g = game(2);
    playCard(g, ME);
    expect(kind(g)).toBe('main');
  });

  it('Hina is on the field after playing', () => {
    const g = game(2);
    playCard(g, ME);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });
});
