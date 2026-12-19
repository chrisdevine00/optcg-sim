/**
 * OP02-051 Emporio.Ivankov (Blue Character, cost 7, 7000, types Revolutionary Army / Impel Down).
 *
 * Card text: "[On Play] Draw card(s) so that you have 3 cards in your hand and then play up to 1 blue
 * [Impel Down] type Character card with a cost of 6 or less from your hand."
 *
 * Q&A (OP02-051): with 4 or more cards in hand you do not need to trash; with 2 or less cards you
 * cannot choose not to draw ("You must draw cards until you have 3 cards whenever possible").
 * Rules: the played card is played by an effect, so it costs no DON!!.
 */
import { describe, expect, it } from 'vitest';
import { decision, play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choices,
  choose,
  chooseNone,
  count,
  donOf,
  kind,
  myTurn,
  offered,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { SC } from './helpers-op02-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

const IV = SC.ivankov7;
const FILLER = [VAN.sai, VAN.marco, VAN.thatch, VAN.hajrudin];

function game(hand: string[], deck: string[] = [], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.crocLeader, BLUE, {
      hand,
      costArea: { active: 7, rested: 0 },
      deck: [...deck, ...Array.from({ length: 12 }, () => BLUE)],
      ...p1,
    }),
    side(SC.luffy, RED),
  );
}

describe('OP02-051 Emporio.Ivankov: [On Play] draw up to 3 cards in hand', () => {
  it('1 card left in hand: draws 2 to reach 3', () => {
    const g = game([IV, VAN.sai], [VAN.marco, VAN.thatch]);
    play(g, g.find('p1', 'hand', IV));
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco, VAN.sai, VAN.thatch].sort());
    expect(count(g, 'p1', 'deck')).toBe(12);
  });

  it('0 cards left in hand: draws 3', () => {
    const g = game([IV], [VAN.marco, VAN.thatch, VAN.sai]);
    play(g, g.find('p1', 'hand', IV));
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco, VAN.sai, VAN.thatch].sort());
  });

  it('exactly 3 cards left in hand: draws nothing', () => {
    const g = game([IV, VAN.sai, VAN.marco, VAN.thatch], [VAN.hajrudin]);
    play(g, g.find('p1', 'hand', IV));
    expect(count(g, 'p1', 'hand')).toBe(3);
    expect(count(g, 'p1', 'deck')).toBe(13);
  });

  it('Q&A: with 4 or more cards in hand nothing is drawn and nothing is trashed', () => {
    const g = game([IV, ...FILLER, VAN.kingdew], [VAN.komachiyo]);
    play(g, g.find('p1', 'hand', IV));
    expect(choices(g)).toEqual([]);
    expect(count(g, 'p1', 'hand')).toBe(5);
    expect(count(g, 'p1', 'trash')).toBe(0);
    expect(count(g, 'p1', 'deck')).toBe(13);
  });

  it('Q&A: the draw is not optional', () => {
    const g = game([IV], [VAN.marco, VAN.thatch, VAN.sai]);
    play(g, g.find('p1', 'hand', IV));
    expect(offered(g, 'p1')).toBe(false);
    expect(count(g, 'p1', 'hand')).toBe(3);
  });
});

describe('OP02-051 Emporio.Ivankov: [On Play] then play up to 1 blue {Impel Down} Character, cost 6 or less, from hand', () => {
  const HAND = [IV, SC.crocodile5, SC.bentham5, 'EB01-022', SC.mohji, SC.blugori, 'OP02-051'];

  it('offers blue {Impel Down} Characters of cost 6 or less only', () => {
    const g = game(HAND);
    play(g, g.find('p1', 'hand', IV, 0));
    expect(kind(g)).toBe('choose');
    // Cost 5 and the cost 6 boundary are in; the second cost 7 Ivankov, blue non-Impel Down Mohji and
    // purple Impel Down Blugori are out.
    expect(choiceCards(g)).toEqual([SC.crocodile5, SC.bentham5, 'EB01-022'].sort());
  });

  it('plays the chosen card from hand without paying its cost', () => {
    const g = game([IV, SC.crocodile5, VAN.sai, VAN.marco]);
    play(g, g.find('p1', 'hand', IV));
    choose(g, [g.find('p1', 'hand', SC.crocodile5)]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([IV, SC.crocodile5].sort());
    expect(donOf(g, 'p1').active).toBe(0);
    expect(donOf(g, 'p1').rested).toBe(7);
  });

  it('the played Character enters active', () => {
    const g = game([IV, SC.crocodile5, VAN.sai, VAN.marco]);
    play(g, g.find('p1', 'hand', IV));
    choose(g, [g.find('p1', 'hand', SC.crocodile5)]);
    expect(g.card(g.find('p1', 'characters', SC.crocodile5)).rested).toBe(false);
  });

  it('a card drawn by the first half can be the one played', () => {
    const g = game([IV, VAN.sai], [SC.crocodile5, VAN.marco]);
    play(g, g.find('p1', 'hand', IV));
    expect(choiceCards(g)).toEqual([SC.crocodile5]);
    choose(g, [g.find('p1', 'hand', SC.crocodile5)]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([IV, SC.crocodile5].sort());
  });

  it('"up to 1": at most one card, and the player may play none', () => {
    const g = game([IV, SC.crocodile5, SC.bentham5, VAN.sai]);
    play(g, g.find('p1', 'hand', IV));
    expect(decision(g)?.max).toBe(1);
    chooseNone(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([IV]);
    expect(count(g, 'p1', 'hand')).toBe(3);
  });

  it('with no eligible card in hand nothing is asked', () => {
    const g = game([IV, SC.mohji, SC.blugori, VAN.sai]);
    play(g, g.find('p1', 'hand', IV));
    // Nothing is playable: the engine may show an empty "up to" pick; it offers no card.
    expect(choices(g)).toEqual([]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([IV]);
  });
});
