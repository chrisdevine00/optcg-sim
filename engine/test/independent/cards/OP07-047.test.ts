/**
 * OP07-047 Trafalgar Law (Character, Blue, cost 4, 4000, Counter 2000, types Heart Pirates /
 * Seven Warlords).
 *
 * Card text: "[Activate: Main] You may return this Character to the owner's hand: If your opponent has
 * 6 or more cards in their hand, your opponent places 1 card from their hand at the bottom of their
 * deck."
 *
 * Rules: returning this card is the cost (paid before the colon, CR 8-3-1); the effect after the
 * colon checks its condition on resolution. The opponent chooses the card (it is their hand).
 * There is no once-per-turn limit and no rest cost.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  activate,
  BLUE,
  canActivate,
  choiceCards,
  choose,
  count,
  decider,
  myTurn,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

const SIX = [VAN.marco, VAN.sai, VAN.kingdew, VAN.thatch, VAN.hajrudin, VAN.komachiyo];

function game(oppHand: string[], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(G3.warlordLeader, BLUE, { characters: [C.law], ...p1 }),
    side(G3.luffy, RED, { hand: oppHand }),
  );
}

describe('OP07-047 Trafalgar Law: [Activate: Main] return this: opponent with 6+ cards bottom-decks 1', () => {
  it('happy path: Law returns to hand; the opponent (6 cards) places a card of their choice at the bottom of their deck', () => {
    const g = game(SIX);
    const law = g.find('p1', 'characters', C.law);
    activate(g, law);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([C.law]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([]);
    expect(decider(g)).toBe('p2');
    expect(choiceCards(g)).toEqual([...SIX].sort());
    choose(g, [g.find('p2', 'hand', VAN.thatch)]);
    expect(count(g, 'p2', 'hand')).toBe(5);
    const deck = g.zone('p2', 'deck');
    expect(deck).toHaveLength(16);
    expect(deck[deck.length - 1]!.card).toBe(VAN.thatch);
  });

  it('exactly 1 card is placed when the opponent holds more than 6', () => {
    const g = game([...SIX, VAN.littleOars]);
    activate(g, g.find('p1', 'characters', C.law));
    choose(g, [g.find('p2', 'hand', VAN.sai)]);
    expect(count(g, 'p2', 'hand')).toBe(6);
    expect(count(g, 'p2', 'deck')).toBe(16);
  });

  it('with only 5 cards in the opponent’s hand: the cost is still paid, but nothing is placed', () => {
    const g = game(SIX.slice(0, 5));
    expect(canActivate(g, g.find('p1', 'characters', C.law))).toBe(true);
    activate(g, g.find('p1', 'characters', C.law));
    expect(sortedIds(g, 'p1', 'hand')).toEqual([C.law]);
    expect(count(g, 'p2', 'hand')).toBe(5);
    expect(count(g, 'p2', 'deck')).toBe(15);
  });

  it('the condition is on cards in the opponent’s hand, not on the activator’s hand', () => {
    const g = game(SIX.slice(0, 5), {
      hand: [VAN.marco, VAN.sai, VAN.thatch, VAN.hajrudin, VAN.kingdew, VAN.komachiyo],
    });
    activate(g, g.find('p1', 'characters', C.law));
    expect(count(g, 'p2', 'hand')).toBe(5);
    expect(count(g, 'p2', 'deck')).toBe(15);
  });

  it('no rest and no DON!! cost: it can be used with no DON!!, and when Law was played this turn', () => {
    const g = game(SIX, {
      characters: [{ card: C.law, playedThisTurn: true }],
      costArea: { active: 0, rested: 0 },
    });
    expect(canActivate(g, g.find('p1', 'characters', C.law))).toBe(true);
  });

  it('a rested Law can still be returned', () => {
    const g = game(SIX, { characters: [{ card: C.law, rested: true }] });
    const law = g.find('p1', 'characters', C.law);
    expect(canActivate(g, law)).toBe(true);
    activate(g, law);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([C.law]);
  });

  it('no once-per-turn limit: replayed Law can activate again this turn (7 cards, then 6)', () => {
    const g = game([...SIX, VAN.littleOars], { costArea: { active: 4, rested: 0 } });
    activate(g, g.find('p1', 'characters', C.law));
    choose(g, [g.find('p2', 'hand', VAN.sai)]);
    play(g, g.find('p1', 'hand', C.law));
    const law = g.find('p1', 'characters', C.law);
    expect(canActivate(g, law)).toBe(true);
    activate(g, law);
    choose(g, [g.find('p2', 'hand', VAN.marco)]);
    expect(count(g, 'p2', 'hand')).toBe(5);
  });

  it('the opponent’s own Characters and the Leader are untouched; only a hand card moves', () => {
    const g = game(SIX);
    activate(g, g.find('p1', 'characters', C.law));
    choose(g, [g.find('p2', 'hand', VAN.komachiyo)]);
    expect(count(g, 'p2', 'life')).toBe(4);
    expect(count(g, 'p2', 'trash')).toBe(0);
  });
});
