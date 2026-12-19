/**
 * OP02-083 Hannyabal (Purple Character, cost 1, 2000, Counter +1000, type Impel Down).
 *
 * Card text: "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 purple [Impel Down]
 * type card other than [Hannyabal] and add it to your hand. Then, place the rest at the bottom of
 * your deck in any order."
 *
 * Rules: only the top 5 cards are looked at. "Up to 1" lets the player take none (CR 8-4-4-1). The card
 * must be purple, have the Impel Down type and not be named Hannyabal. The rest go to the bottom of the
 * deck in the order the player picks.
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  C,
  choiceCards,
  choose,
  chooseNone,
  decisionKind,
  fillN,
  kind,
  mine,
  OP,
  sorted,
} from './helpers-op02-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = OP.hannyabal;
const FILL = C.fill;

/** A deck whose top 5 are `top`, then 10 Gordon. */
function start(top: string[], rest: string[] = fillN(FILL, 10)) {
  const g = mine({ hand: [ME], deck: [...top, ...rest] });
  play(g, g.find('p1', 'hand', ME));
  return g;
}

/** Answer any pending "place the next card at the bottom" order decisions with the first option. */
function orderAny(g: TestGame) {
  for (let i = 0; i < 10 && kind(g) === 'order'; i++) {
    g.act(g.legal().find((a) => a.type === 'order')!);
  }
}

const deckCards = (g: TestGame) => g.zone('p1', 'deck').map((c) => c.card);

describe('OP02-083 Hannyabal: [On Play] look at 5, add up to 1 purple Impel Down card', () => {
  const top = [FILL, OP.blugori, OP.shiryu, OP.blueImpel, ME];

  it('adds the chosen purple [Impel Down] card to the hand', () => {
    const g = start(top);
    choose(g, [g.find('p1', 'deck', OP.shiryu)]);
    orderAny(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([OP.shiryu]);
  });

  it('offers only purple [Impel Down] cards: not a blue [Impel Down], not [Hannyabal], not a FILM card', () => {
    const g = start(top);
    expect(choiceCards(g)).toEqual([OP.shiryu, OP.blugori].sort());
  });

  it('"up to 1": only one card is added even with two valid cards', () => {
    const g = start(top);
    choose(g, [g.find('p1', 'deck', OP.blugori)]);
    orderAny(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([OP.blugori]);
    expect(deckCards(g)).toContain(OP.shiryu);
  });

  it('"up to 1": the player may take nothing, and all 5 cards go to the bottom', () => {
    const g = start(top);
    chooseNone(g);
    orderAny(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([]);
    expect(deckCards(g)).toHaveLength(15);
    expect(deckCards(g).slice(0, 10)).toEqual(fillN(FILL, 10));
    expect(deckCards(g).slice(10).sort()).toEqual([...top].sort());
  });

  it('only the top 5 cards are looked at: a valid card in 6th place is not offered', () => {
    const g = start([FILL, FILL, FILL, FILL, FILL], [OP.shiryu, ...fillN(FILL, 9)]);
    expect(choiceCards(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    orderAny(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([]);
  });

  it('the cards not taken go to the bottom; the 6th card becomes the top of the deck', () => {
    const g = start(top, [OP.blugori, ...fillN(FILL, 9)]);
    choose(g, [g.find('p1', 'deck', OP.shiryu)]);
    orderAny(g);
    const d = deckCards(g);
    expect(d).toHaveLength(14);
    expect(d[0]).toBe(OP.blugori);
    expect(d.slice(10).sort()).toEqual([FILL, OP.blugori, OP.blueImpel, ME].sort());
  });

  it('the rest go to the bottom in the order the player picks', () => {
    const g = start(top);
    choose(g, [g.find('p1', 'deck', OP.shiryu)]);
    for (const card of [OP.blueImpel, ME, FILL, OP.blugori]) {
      if (kind(g) !== 'order') break; // the last card has one place left: the engine fills it
      const pick = g.legal().find((a) => a.type === 'order' && g.card(a.first).card === card);
      act(g, pick!);
    }
    expect(deckCards(g).slice(10)).toEqual([OP.blueImpel, ME, FILL, OP.blugori]);
  });

  it('with no valid card in the top 5 nothing is added and the 5 cards still go to the bottom', () => {
    const g = start([FILL, OP.blueImpel, ME, FILL, FILL]);
    expect(choiceCards(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    orderAny(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([]);
    expect(deckCards(g)).toHaveLength(15);
  });

  it('with only 3 cards in the deck it looks at those 3', () => {
    const g = mine({ hand: [ME], deck: [OP.blugori, FILL, FILL] });
    play(g, g.find('p1', 'hand', ME));
    expect(choiceCards(g)).toEqual([OP.blugori]);
    choose(g, [g.find('p1', 'deck', OP.blugori)]);
    orderAny(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([OP.blugori]);
    expect(deckCards(g)).toEqual([FILL, FILL]);
  });

  it('is a plain 2000-power Character after the effect and asks nothing more', () => {
    const g = start(top);
    chooseNone(g);
    orderAny(g);
    expect(decisionKind(g)).toBe('main');
    expect(g.power(g.find('p1', 'characters', ME))).toBe(2000);
  });
});
