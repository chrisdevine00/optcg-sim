/**
 * OP06-045 Kuzan (Character, Blue, cost 3, 5000, no Counter, type Navy).
 *
 * Card text: "[On Play] Draw 2 cards and place 2 cards from your hand at the bottom of your deck in
 * any order."
 *
 * Rules: the draw is first, so the 2 placed cards may be the ones just drawn; the owner chooses
 * the order (CR 3-1-7); "place 2" is exact when the hand has at least 2 cards.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { choices, choose, kind } from './kit.ts';
import { deckOf, handOf, myTurn, orderCards, SC, side } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const KUZAN = 'OP06-045';

// Top first: Sai, Marco, Hajrudin, then Mohji x5.
const DECK = [SC.c2, SC.c3, SC.c4, SC.c1, SC.c1, SC.c1, SC.c1, SC.c1];

function game(p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, {
      hand: [KUZAN, SC.c5, SC.c6],
      deck: DECK,
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.c1),
  );
  play(g, g.find('p1', 'hand', KUZAN));
  return g;
}

describe('OP06-045 Kuzan: [On Play] draw 2, then place 2 cards from hand at the bottom of the deck in any order', () => {
  it('draws 2 first: the drawn cards are in the hand when the 2 to place are chosen', () => {
    const g = game();
    expect(handOf(g)).toEqual([SC.c2, SC.c3, SC.c5, SC.c6].sort());
    expect(kind(g)).toBe('choose');
  });

  it('happy path: 2 old hand cards go to the bottom, hand ends with 2 cards', () => {
    const g = game();
    choose(g, [g.find('p1', 'hand', SC.c5), g.find('p1', 'hand', SC.c6)]);
    orderCards(g, [SC.c5, SC.c6]);
    expect(handOf(g)).toEqual([SC.c2, SC.c3].sort());
    expect(deckOf(g).slice(-2)).toEqual([SC.c5, SC.c6]);
  });

  it('the cards just drawn may be placed', () => {
    const g = game();
    choose(g, [g.find('p1', 'hand', SC.c2), g.find('p1', 'hand', SC.c3)]);
    orderCards(g, [SC.c2, SC.c3]);
    expect(handOf(g)).toEqual([SC.c5, SC.c6].sort());
    expect(deckOf(g).slice(-2)).toEqual([SC.c2, SC.c3]);
  });

  it('any order: the owner can put them in either order', () => {
    const g = game();
    choose(g, [g.find('p1', 'hand', SC.c5), g.find('p1', 'hand', SC.c6)]);
    orderCards(g, [SC.c6, SC.c5]);
    expect(deckOf(g).slice(-2)).toEqual([SC.c6, SC.c5]);
  });

  it('exactly 2 cards are placed, not fewer: the choice cannot be skipped', () => {
    const g = game();
    expect(g.legal().some((a) => a.type === 'done')).toBe(false);
    const first = choices(g)[0]!;
    g.act({ type: 'pick', choice: first });
    expect(kind(g)).toBe('choose');
    expect(g.legal().some((a) => a.type === 'done')).toBe(false);
  });

  it('the deck shrinks by 2 for the draw and grows by 2 for the placement (net: unchanged)', () => {
    const g = game();
    expect(deckOf(g)).toHaveLength(DECK.length - 2);
    choose(g, [g.find('p1', 'hand', SC.c5), g.find('p1', 'hand', SC.c6)]);
    orderCards(g, []);
    expect(deckOf(g)).toHaveLength(DECK.length);
  });

  it('with Kuzan as the only card in hand: draws 2 and must place both', () => {
    const g = game({ hand: [KUZAN] });
    expect(handOf(g)).toEqual([SC.c2, SC.c3].sort());
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', SC.c2), g.find('p1', 'hand', SC.c3)]);
    orderCards(g, [SC.c2, SC.c3]);
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g).slice(-2)).toEqual([SC.c2, SC.c3]);
  });

  it('Kuzan himself stays on the field', () => {
    const g = game();
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([KUZAN]);
  });

  it('the cards not chosen are untouched and the rest of the deck keeps its order', () => {
    const g = game();
    choose(g, [g.find('p1', 'hand', SC.c5), g.find('p1', 'hand', SC.c6)]);
    orderCards(g, []);
    expect(deckOf(g).slice(0, 6)).toEqual([SC.c4, SC.c1, SC.c1, SC.c1, SC.c1, SC.c1]);
  });
});
