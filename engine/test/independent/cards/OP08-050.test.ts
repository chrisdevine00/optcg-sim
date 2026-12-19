/**
 * OP08-050 Namule (Character, Blue, cost 3, 2000, Counter +1000, [Blocker], types Fish-Man /
 * Whitebeard Pirates).
 *
 * Card text (cards/data):
 *   "[Blocker] [On Play] Draw 2 cards and place 2 cards from your hand at the top or bottom of your
 *    deck in any order."
 *
 * Rules: draw first, then place exactly 2 cards of the player's choice from the whole hand; the
 * pair goes together to the top or to the bottom, "in any order" means the player picks which of the
 * two is above the other (CR 4-10 / 11-3). [Blocker] (CR 10-1-1) rests it to become the new target.
 */
import { describe, expect, it } from 'vitest';
import { attack, blockers, play } from '../helpers.ts';
import { choose, kind, outcomes, theirTurn } from './kit.ts';
import { hand, myTurn, optionIds, pickOpt, RED, SC, side } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const NAMULE = 'OP08-050';
const BLUE = 'OP02-060';

// Deck top first: A=Sai, B=Marco, then Thatch, Kingdew. Hand besides Namule: Komachiyo.
const A = SC.sai;
const B = SC.marco;
const K = SC.komachiyo;

function game(p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.crocodile, BLUE, {
      hand: [NAMULE, K],
      deck: [A, B, SC.thatch, SC.kingdew],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.luffy, RED),
  );
  play(g, g.find('p1', 'hand', NAMULE));
  return g;
}

/** Top or bottom, then "in any order": the order decision answered with its first offer. */
function place(g: TestGame, where: 'top' | 'bottom') {
  pickOpt(g, where);
  expect(kind(g)).toBe('order');
  g.act(g.legal().find((a) => a.type === 'order')!);
}

const state = (g: TestGame) =>
  `${hand(g, 'p1').join(',')}|${g
    .zone('p1', 'deck')
    .map((c) => c.card)
    .join(',')}`;

describe('OP08-050 Namule: [Blocker]; [On Play] draw 2, place 2 from hand on top/bottom in any order', () => {
  it('draws 2 first: the hand offered for placing holds the old card and both drawn cards', () => {
    const g = game();
    expect(kind(g)).toBe('choose');
    expect(hand(g, 'p1')).toEqual([A, B, K].sort());
  });

  it('net effect: the hand ends with 1 card and the deck with 4 (draw 2, place 2) in every branch', () => {
    const g = game();
    const sizes = outcomes(
      g,
      'p1',
      (b) => `${b.zone('p1', 'hand').length}/${b.zone('p1', 'deck').length}`,
    );
    expect(sizes).toEqual(new Set(['1/4']));
  });

  it('both cards go together to the top or both to the bottom (never one of each)', () => {
    const g = game();
    const res = [...outcomes(g, 'p1', state)];
    for (const r of res) {
      const deck = r.split('|')[1]!.split(',');
      const mid = [SC.thatch, SC.kingdew].join(',');
      expect(deck.slice(0, 2).join(',') === mid || deck.slice(2).join(',') === mid).toBe(true);
    }
  });

  it('either the top or the bottom can be chosen', () => {
    const g = game();
    choose(g, [g.find('p1', 'hand', A), g.find('p1', 'hand', B)]);
    expect(optionIds(g).sort()).toEqual(['bottom', 'top']);
    place(g, 'top');
    expect(
      g
        .zone('p1', 'deck')
        .slice(2)
        .map((c) => c.card),
    ).toEqual([SC.thatch, SC.kingdew]);
    expect(hand(g, 'p1')).toEqual([K]);
  });

  it('bottom: the two cards sit below the former deck', () => {
    const g = game();
    choose(g, [g.find('p1', 'hand', A), g.find('p1', 'hand', B)]);
    place(g, 'bottom');
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck.slice(0, 2)).toEqual([SC.thatch, SC.kingdew]);
    expect(deck.slice(2).sort()).toEqual([A, B].sort());
  });

  it('any 2 cards of the hand may be placed: the old card too', () => {
    const g = game();
    choose(g, [g.find('p1', 'hand', K), g.find('p1', 'hand', A)]);
    place(g, 'top');
    expect(hand(g, 'p1')).toEqual([B]);
  });

  it('"in any order": for a chosen pair, both orders of the two cards can be reached on top', () => {
    const g = game();
    const topTwo = new Set<string>();
    for (const r of outcomes(g, 'p1', state)) {
      const deck = r.split('|')[1]!.split(',');
      if (deck[2] === SC.thatch) topTwo.add(deck.slice(0, 2).join(','));
    }
    // 3 possible pairs from {Sai, Marco, Komachiyo} x 2 orders = 6 distinct tops
    expect(topTwo.size).toBe(6);
  });

  it('[Blocker] is on the printed card', () => {
    const g = game();
    choose(g, [g.find('p1', 'hand', A), g.find('p1', 'hand', B)]);
    place(g, 'top');
    expect(g.card(g.find('p1', 'characters', NAMULE)).keywords).toContain('Blocker');
  });

  it('[Blocker]: on the opponent’s attack it can be chosen to block', () => {
    const g = theirTurn(
      side(SC.crocodile, BLUE, { characters: [NAMULE] }),
      side(SC.luffy, RED, { characters: [SC.sai] }),
    );
    attack(g, g.find('p2', 'characters', SC.sai), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', NAMULE)]);
  });
});
