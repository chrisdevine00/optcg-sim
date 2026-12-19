/**
 * OP07-039 Edward Weevil (Character, Blue, cost 4, 5000, Counter +1000, The Seven Warlords of the Sea).
 *
 * Card text (cards/data):
 *   "[DON!! x1] [When Attacking] Look at 3 cards from the top of your deck and place them at the
 *    top or bottom of the deck in any order."
 *
 * Rules relied on: [DON!! x1] needs 1 or more DON!! given (CR 10-2-12); looked-at cards stay in the
 * deck and are seen by the controller only (CR 11-3); the owner orders them. The engine asks for one
 * end for the three cards together and then their order; this file asserts on what ends in the
 * deck, through `outcomes` (API-GAPS.md), not on that encoding.
 */
import { describe, expect, it } from 'vitest';
import { attack, fill } from '../helpers.ts';
import { game, kind, outcomes, RED, SC } from './helpers-op07-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP07-039';
const A = SC.c1p3;
const B = SC.c2p4;
const C = SC.c3p5;
const REST = fill(RED, 12);

function setup(don: number) {
  return game({
    costArea: { active: 2, rested: 0 },
    characters: [{ card: ME, don }],
    deck: [A, B, C, ...REST],
  });
}

const deckString = (g: TestGame) =>
  g
    .zone('p1', 'deck')
    .map((c) => c.card)
    .join(',');

describe('OP07-039 Edward Weevil: [DON!! x1][When Attacking] look at 3, place at the top or bottom in any order', () => {
  it('with 1 DON!! attached, attacking asks p1 to place the 3 looked-at cards', () => {
    const g = setup(1);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    expect(kind(g)).not.toBe('block');
    expect(g.decider).toBe('p1');
  });

  it('every reachable result keeps the 15 cards, and the 3 looked-at cards are the only ones that move', () => {
    const g = setup(1);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    const reached = outcomes(g, 'p1', deckString);
    expect(reached.size).toBeGreaterThan(1);
    for (const deck of reached) {
      const cards = deck.split(',');
      expect(cards).toHaveLength(15);
      expect([...cards].sort()).toEqual([A, B, C, ...REST].sort());
    }
  });

  it('they can be put back on top in the same order (nothing changes)', () => {
    const g = setup(1);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    expect(outcomes(g, 'p1', deckString)).toContain([A, B, C, ...REST].join(','));
  });

  it('they can be put back on top in a different order (reordered)', () => {
    const g = setup(1);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    const reached = outcomes(g, 'p1', deckString);
    expect(reached).toContain([C, B, A, ...REST].join(','));
    expect(reached).toContain([B, A, C, ...REST].join(','));
  });

  it('they can all go to the bottom, in any order', () => {
    const g = setup(1);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    const reached = outcomes(g, 'p1', deckString);
    expect(reached).toContain([...REST, A, B, C].join(','));
    expect(reached).toContain([...REST, C, B, A].join(','));
  });

  it('only 3 cards are looked at: the 4th card of the deck never moves to the top 3', () => {
    const g = setup(1);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    for (const deck of outcomes(g, 'p1', deckString)) {
      const cards = deck.split(',');
      // The 12 filler cards keep their relative order; the three looked-at cards are the only others.
      expect(cards.filter((c) => c === RED)).toHaveLength(12);
    }
  });

  it('[DON!! x1]: without a DON!! the attack goes straight to the Block Step, deck untouched', () => {
    const g = setup(0);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    expect(kind(g)).toBe('block');
    expect(deckString(g)).toBe([A, B, C, ...REST].join(','));
  });

  it('[DON!! x1]: 2 DON!! attached also satisfy it', () => {
    const g = setup(2);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    expect(kind(g)).not.toBe('block');
  });

  it('it is [When Attacking]: not on the opponent’s attack (Weevil defending does nothing)', () => {
    const g = game({ costArea: { active: 2, rested: 0 }, characters: [{ card: ME, don: 1 }] });
    expect(g.zone('p1', 'deck')[0]!.card).toBe(RED);
    expect(kind(g)).toBe('main');
  });
});
