/**
 * ST11-004 New Genesis (Event, Green, cost 1, {FILM}/{Music}).
 * "[Main] If your Leader is [Uta], look at 3 cards from the top of your deck, reveal up to 1 {FILM}
 *  type card other than [New Genesis] and add it to your hand. Then, place the rest at the bottom of
 *  your deck in any order and set up to 1 of your DON!! cards as active."
 * Official Q&A: if no card is added, the DON!! can still be set as active.
 *
 * Scenery: P-015 Sunny-Kun and ST05-007 Gordon are {FILM}; OP02-060 Mohji and OP01-023 Marco are not.
 */
import { describe, expect, it } from 'vitest';
import { type InstanceId } from '@optcg/engine';
import { act } from '../helpers.ts';
import {
  addDon,
  at,
  atMain,
  choose,
  chooseNone,
  choices,
  deck,
  decision,
  don,
  hand,
  kind,
  playFromHand,
  pos,
  ST10,
  trash,
  VN,
  X,
} from './helpers-st10-14-ind-g1.ts';
import type { TestGame } from '../../fixtures/index.ts';

const U = 'ST11-004';
const FILM = X.sunny; // P-015
const NON = VN.mohji; // OP02-060
const NON2 = VN.c3; // OP01-023

/** Deck with the given top cards; the rest is Marco (not {FILM}) so nothing below the top 3 matters. */
const FILLER = 'OP01-010'; // Komachiyo: Red, cost 1, not {FILM}
const game = (top: string[], leader: string = ST10.uta, p1: Record<string, unknown> = {}) =>
  pos({ leader, hand: [U], deck: [...top, ...Array(10 - top.length).fill(FILLER)], ...p1 }, {});

/**
 * Answer the bottom-of-deck `order` decision with the cards in the order given (first = placed first).
 * The engine places the last remaining card on its own, so answering stops when no order is pending.
 */
function orderBottom(g: TestGame, cards: string[]) {
  for (const card of cards) {
    if (decision(g)?.kind !== 'order') return;
    const opt = g
      .legal()
      .find((a) => a.type === 'order' && g.card(a.first as InstanceId).card === card);
    if (!opt) throw new Error(`no order option for ${card}`);
    act(g, opt as never);
  }
}

describe('ST11-004 New Genesis', () => {
  it('Leader is Uta: only {FILM} cards among the top 3 are offered (no non-FILM, no New Genesis)', () => {
    const g = game([FILM, U, NON, 'ST05-007']);
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    expect(choices(g).map((i) => g.card(i).card)).toEqual([FILM]);
  });

  it('adds the chosen {FILM} card to my hand', () => {
    const g = game([NON, FILM, NON2]);
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'deck', FILM)]);
    expect(hand(g)).toEqual([FILM]);
  });

  it('looks at exactly 3 cards: a {FILM} card in 4th place is not offered', () => {
    const g = game([NON, NON2, NON, FILM]);
    playFromHand(g, U);
    // Nothing in the top 3 is eligible: the pick (if asked) has no candidate.
    expect(choices(g)).toEqual([]);
  });

  it('[New Genesis] itself cannot be added, even though it is a {FILM} card', () => {
    const g = game([U, NON, NON2]);
    playFromHand(g, U);
    expect(choices(g)).toEqual([]);
  });

  it('the rest (2 cards) go to the bottom of the deck, in the order I choose', () => {
    const g = game([FILM, NON, NON2]);
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'deck', FILM)]);
    orderBottom(g, [NON, NON2]);
    addDon(g, 1);
    const d = deck(g);
    expect(d).toHaveLength(9);
    expect(d.slice(-2)).toEqual([NON, NON2]);
  });

  it('the other order is possible too', () => {
    const g = game([FILM, NON, NON2]);
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'deck', FILM)]);
    orderBottom(g, [NON2, NON]);
    addDon(g, 1);
    expect(deck(g).slice(-2)).toEqual([NON2, NON]);
  });

  it('"up to 1": adding nothing puts all 3 cards at the bottom', () => {
    const g = game([FILM, NON, NON2]);
    playFromHand(g, U);
    chooseNone(g);
    orderBottom(g, [FILM, NON, NON2]);
    addDon(g, 1);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(10);
    expect(deck(g).slice(-3)).toEqual([FILM, NON, NON2]);
  });

  it('sets up to 1 DON!! as active: the rested DON!! paid for the Event is untapped', () => {
    const g = game([FILM, NON, NON2]);
    playFromHand(g, U);
    expect(don(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
    choose(g, [at(g, 'p1', 'deck', FILM)]);
    orderBottom(g, [NON, NON2]);
    addDon(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 10, rested: 0 });
  });

  it('Q&A: with no card added the DON!! can still be set as active', () => {
    const g = game([NON, NON2, NON]);
    playFromHand(g, U);
    if (kind(g) === 'choose' && choices(g).length === 0) chooseNone(g);
    if (kind(g) === 'order') orderBottom(g, [NON, NON2, NON]);
    addDon(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 10, rested: 0 });
    expect(hand(g)).toEqual([]);
  });

  it('"up to 1": the DON!! may be left rested', () => {
    const g = game([FILM, NON, NON2]);
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'deck', FILM)]);
    orderBottom(g, [NON, NON2]);
    addDon(g, 0);
    expect(don(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
  });

  it('if my Leader is not [Uta]: nothing happens (no cards looked at, DON!! stays rested)', () => {
    const g = game([FILM, NON, NON2], ST10.law);
    playFromHand(g, U);
    expect(atMain(g, 'p1')).toBe(true);
    expect(hand(g)).toEqual([]);
    expect(deck(g).slice(0, 3)).toEqual([FILM, NON, NON2]);
    expect(don(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
    expect(trash(g)).toEqual([U]);
  });
});
