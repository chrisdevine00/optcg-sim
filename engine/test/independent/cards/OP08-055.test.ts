/**
 * OP08-055 Phoenix Brand (Event, Blue, cost 4, type Former Whitebeard Pirates).
 *
 * Card text: "[Main] You may reveal 2 cards with a type including "Whitebeard Pirates" from your
 * hand: Place up to 1 Character with a cost of 6 or less at the bottom of the owner's deck."
 *
 * Official Q&A (qa_op08 Q14): the cost means showing the 2 cards to the opponent, then returning
 * them to where they were (the hand).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  decline,
  hasEvent,
  kind,
  LEAD,
  myTurn,
  offered,
  payWith,
  reachablePickSets,
  RED,
  side,
} from './kit.ts';
import { charsOf, deckOf, handOf, LD, NO, trashOf, WB } from './helpers-op08-ind-g3.ts';

const EV = WB.brand;

function game(hand: string[], p2: Partial<PlayerSpec> = {}, p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(LD.croc, NO.mohji1, {
      hand: [EV, ...hand],
      costArea: { active: 4, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [WB.thatch6, WB.curiel7, NO.sai2], ...p2 }),
  );
  play(g, g.find('p1', 'hand', EV));
  return g;
}

/** Say yes to the cost and reveal the first two cards given. */
function reveal(g: ReturnType<typeof game>, a: string, b: string) {
  if (offered(g, 'p1')) accept(g);
  payWith(g, [g.find('p1', 'hand', a, 0), g.find('p1', 'hand', a === b ? a : b, a === b ? 1 : 0)]);
}

describe('OP08-055 Phoenix Brand: [Main] reveal 2 Whitebeard Pirates cards: place a Character cost <= 6 at the deck bottom', () => {
  it('happy path: the opponent’s cost-6 Character goes to the bottom of the opponent’s deck', () => {
    const g = game([WB.atmos4, WB.jil4]);
    reveal(g, WB.atmos4, WB.jil4);
    choose(g, [g.find('p2', 'characters', WB.thatch6)]);
    expect(charsOf(g, 'p2')).toEqual([WB.curiel7, NO.sai2].sort());
    expect(deckOf(g, 'p2')[deckOf(g, 'p2').length - 1]).toBe(WB.thatch6);
    expect(deckOf(g, 'p2')).toHaveLength(16);
  });

  it('Q14: the two revealed cards go back to the hand; only the Event is spent', () => {
    const g = game([WB.atmos4, WB.jil4]);
    reveal(g, WB.atmos4, WB.jil4);
    choose(g, [g.find('p2', 'characters', NO.sai2)]);
    expect(handOf(g)).toEqual([WB.atmos4, WB.jil4].sort());
    expect(trashOf(g)).toEqual([EV]);
    expect(hasEvent(g, 'CardRevealed', { card: WB.atmos4 })).toBe(true);
    expect(hasEvent(g, 'CardRevealed', { card: WB.jil4 })).toBe(true);
  });

  it('cost limit: a cost-7 Character is not offered, cost-6 and cost-2 are', () => {
    const g = game([WB.atmos4, WB.jil4]);
    reveal(g, WB.atmos4, WB.jil4);
    expect(choiceCards(g)).toEqual([WB.thatch6, NO.sai2].sort());
  });

  it('any Character may be chosen, including your own, which goes to the bottom of its owner’s (your) deck', () => {
    const g = game([WB.atmos4, WB.jil4], {}, { characters: [WB.kingdew5] });
    reveal(g, WB.atmos4, WB.jil4);
    expect(choiceCards(g)).toContain(WB.kingdew5);
    choose(g, [g.find('p1', 'characters', WB.kingdew5)]);
    expect(deckOf(g)[deckOf(g).length - 1]).toBe(WB.kingdew5);
    expect(charsOf(g)).toEqual([]);
  });

  it('"up to 1": choosing none places nothing, but the cost was paid and the Event is trashed', () => {
    const g = game([WB.atmos4, WB.jil4]);
    reveal(g, WB.atmos4, WB.jil4);
    chooseNone(g);
    expect(charsOf(g, 'p2')).toHaveLength(3);
    expect(trashOf(g)).toEqual([EV]);
  });

  it('"you may": declining the cost does nothing', () => {
    const g = game([WB.atmos4, WB.jil4]);
    if (offered(g, 'p1')) decline(g);
    expect(charsOf(g, 'p2')).toHaveLength(3);
    expect(kind(g)).toBe('main');
  });

  it('the cost needs 2 cards: with only one Whitebeard Pirates card in hand nothing is placed', () => {
    const g = game([WB.atmos4, NO.sai2]);
    if (offered(g, 'p1')) accept(g);
    expect(charsOf(g, 'p2')).toHaveLength(3);
  });

  it('only cards whose type includes Whitebeard Pirates can be revealed: non-matching cards are not offered', () => {
    const g = game([WB.atmos4, WB.jil4, NO.hajrudin4]);
    if (offered(g, 'p1')) accept(g);
    const sets = [...reachablePickSets(g)];
    expect(sets.length).toBeGreaterThan(0);
    for (const s of sets) {
      expect(s).toContain(WB.atmos4);
      expect(s).toContain(WB.jil4);
      expect(s).not.toContain(NO.hajrudin4);
    }
  });

  it('"type includes": Former Whitebeard Pirates and Whitebeard Pirates Allies cards can be revealed', () => {
    const g = game([WB.marcoFormer3, WB.oars7]);
    if (offered(g, 'p1')) accept(g);
    const sets = [...reachablePickSets(g)];
    expect(sets.length).toBeGreaterThan(0);
    for (const s of sets) {
      expect(s).toContain(WB.marcoFormer3);
      expect(s).toContain(WB.oars7);
    }
  });
});
