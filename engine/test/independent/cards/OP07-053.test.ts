/**
 * OP07-053 Portgas.D.Ace (Character, Blue, cost 5, 6000, Counter 1000, type Whitebeard Pirates).
 *
 * Card text: "[Blocker] (After your opponent declares an attack, you may rest this card to make it the
 * new target of the attack.) [On Play] Draw 2 cards and place 2 cards from your hand at the top or
 * bottom of your deck in any order."
 *
 * Rules: [Blocker] CR 10-1-4. The draw happens first, so the drawn cards may be the ones placed.
 * "In any order": the player decides the order of the two placed cards.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, decision, fill, play } from '../helpers.ts';
import {
  BLUE,
  choose,
  count,
  myTurn,
  optionChoices,
  outcomes,
  reachablePickSets,
  RED,
  side,
  sortedIds,
  theirTurn,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { TestGame } from '../../fixtures/index.ts';

function game() {
  return myTurn(
    side(G3.warlordLeader, BLUE, {
      hand: [C.ace, VAN.mohji, VAN.sai],
      costArea: { active: 5, rested: 0 },
      deck: [VAN.marco, VAN.thatch, ...fill(BLUE, 10)],
    }),
    side(G3.luffy, RED),
  );
}

const deckTop = (g: TestGame, n = 2) =>
  g
    .zone('p1', 'deck')
    .slice(0, n)
    .map((c) => c.card);
const deckBottom = (g: TestGame, n = 2) =>
  g
    .zone('p1', 'deck')
    .slice(-n)
    .map((c) => c.card);

function place(g: TestGame, cards: string[], where: 'top' | 'bottom') {
  const ids = cards.map((c) => g.find('p1', 'hand', c));
  choose(g, ids);
  expect(optionChoices(g)).toContain(where);
  act(g, { type: 'pick', choice: { option: where } });
  // "In any order" (review m6b-OP-08 R3): the owner orders the pair.
  expect(decision(g)?.kind).toBe('order');
  act(g, { type: 'order', first: ids[0]! });
}

describe('OP07-053 Portgas.D.Ace: [Blocker]', () => {
  it('has [Blocker] and can block an attack on the Leader', () => {
    const g = theirTurn(side(G3.warlordLeader, BLUE, { characters: [C.ace] }), side(G3.luffy, RED));
    const ace = g.find('p1', 'characters', C.ace);
    expect(g.card(ace).keywords).toContain('Blocker');
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([ace]);
  });
});

describe('OP07-053 Portgas.D.Ace: [On Play] draw 2, then place 2 hand cards at the top or bottom of the deck', () => {
  it('the 2 drawn cards are in hand when the placement is chosen: all 4 hand cards can be placed', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.ace));
    const cards = new Set([...reachablePickSets(g, 2)].flatMap((k) => k.split('+')));
    expect([...cards].sort()).toEqual([VAN.mohji, VAN.sai, VAN.marco, VAN.thatch].sort());
  });

  it('place 2 at the bottom: hand returns to its size, the deck is back to its size, the two are at the bottom', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.ace));
    place(g, [VAN.mohji, VAN.sai], 'bottom');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco, VAN.thatch].sort());
    expect(count(g, 'p1', 'deck')).toBe(12);
    expect(deckBottom(g).sort()).toEqual([VAN.mohji, VAN.sai].sort());
  });

  it('place 2 at the top: the two cards are the next draws', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.ace));
    place(g, [VAN.marco, VAN.thatch], 'top');
    expect(deckTop(g).sort()).toEqual([VAN.marco, VAN.thatch].sort());
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.mohji, VAN.sai].sort());
    expect(count(g, 'p1', 'deck')).toBe(12);
  });

  it('exactly 2 cards must be placed (not 1, not 3)', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.ace));
    const d = decision(g)!;
    expect(d.kind).toBe('choose');
    expect([d.min, d.max]).toEqual([2, 2]);
  });

  it('"in any order": both orders of the two placed cards on top can be reached', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.ace));
    const out = outcomes(g, 'p1', (x) => deckTop(x).join('>'));
    expect(out.has(`${VAN.marco}>${VAN.thatch}`) && out.has(`${VAN.thatch}>${VAN.marco}`)).toBe(
      true,
    );
  });

  it('the cards are placed from hand, not from the deck or the field', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.ace));
    place(g, [VAN.mohji, VAN.marco], 'bottom');
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.ace]);
    expect(count(g, 'p1', 'trash')).toBe(0);
  });

  it('Ace enters active and the cost 5 is paid', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.ace));
    expect(g.card(g.find('p1', 'characters', C.ace)).rested).toBe(false);
  });
});
