/**
 * OP04-002 Igaram (Character, Red, cost 2, 3000, {Alabasta}).
 * "[Activate:Main] You may rest this Character and give your 1 active Leader -5000 power during
 * this turn: Look at 5 cards from the top of your deck; reveal up to 1 [Alabasta] type card and
 * add it to your hand. Then, place the rest at the bottom of your deck in any order."
 * Q&A (QA-OP04): usable when my active Leader's power was reduced to 0 (Yes; the Leader has -5000).
 * Scenery: ST01-009 Nefeltari Vivi and ST37-004 Chopper are vanilla {Alabasta}; P-015, OP01-012,
 * OP01-023 etc. are not {Alabasta}.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  activate,
  anyOrder,
  canActivate,
  choose,
  choices,
  chooseNone,
  deckOf,
  hand,
  kind,
  myTurn,
  rested,
  SC,
  side,
  trash,
} from './helpers-op04-ind-g1.ts';

const IGARAM = 'OP04-002';
const DECK = [SC.c1, SC.alaC2, SC.c2, SC.alaC4, SC.c3, SC.c4, SC.c5, SC.c6, SC.c7, SC.c8];

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.luffy, SC.c1, { characters: [IGARAM], deck: DECK, ...p1 }),
    side(SC.croc, SC.mohji),
  );
}
const IGARAM_USE = (g: ReturnType<typeof game>) => activate(g, g.find('p1', 'characters', IGARAM));

describe('OP04-002 Igaram: rest, Leader -5000: look at 5, add up to 1 {Alabasta}, rest to the bottom', () => {
  it('happy path: rests Igaram, Leader gets -5000, an {Alabasta} from the top 5 is added', () => {
    const g = game();
    IGARAM_USE(g);
    choose(g, [g.find('p1', 'deck', SC.alaC2)]);
    anyOrder(g);
    expect(hand(g, 'p1')).toEqual([SC.alaC2]);
    expect(g.card(g.find('p1', 'characters', IGARAM)).rested).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(0);
    expect(kind(g)).toBe('main');
  });

  it('only {Alabasta} cards among the top 5 are offered', () => {
    const g = game();
    IGARAM_USE(g);
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([SC.alaC2, SC.alaC4].sort());
    chooseNone(g);
  });

  it('only 5 cards are looked at: an {Alabasta} in 6th place is not offered', () => {
    const g = game({ deck: [SC.c1, SC.c2, SC.c3, SC.c4, SC.c5, SC.alaC2, SC.c6] });
    IGARAM_USE(g);
    expect(choices(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    anyOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('the rest go to the bottom of the deck, the cards below the top 5 keep their place on top', () => {
    const g = game();
    IGARAM_USE(g);
    choose(g, [g.find('p1', 'deck', SC.alaC2)]);
    anyOrder(g);
    const deck = deckOf(g, 'p1');
    expect(deck.slice(0, 5)).toEqual([SC.c4, SC.c5, SC.c6, SC.c7, SC.c8]);
    expect(deck.slice(5).sort()).toEqual([SC.c1, SC.c2, SC.alaC4, SC.c3].sort());
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('"up to 1": choosing none adds nothing and all 5 looked-at cards go to the bottom', () => {
    const g = game();
    IGARAM_USE(g);
    chooseNone(g);
    anyOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(deckOf(g, 'p1').slice(5).sort()).toEqual(
      [SC.c1, SC.alaC2, SC.c2, SC.alaC4, SC.c3].sort(),
    );
  });

  it('only 1 card is added even though two {Alabasta} were there', () => {
    const g = game();
    IGARAM_USE(g);
    choose(g, [g.find('p1', 'deck', SC.alaC4)]);
    anyOrder(g);
    expect(hand(g, 'p1')).toEqual([SC.alaC4]);
    expect(deckOf(g, 'p1')).toContain(SC.alaC2);
  });

  it('cost: a rested Igaram cannot be activated', () => {
    const g = game({ characters: [rested(IGARAM)] });
    expect(canActivate(g, g.find('p1', 'characters', IGARAM))).toBe(false);
  });

  it('cost: the Leader must be active; a rested Leader cannot pay -5000', () => {
    const g = game({ leader: { card: SC.luffy, rested: true } as never });
    expect(canActivate(g, g.find('p1', 'characters', IGARAM))).toBe(false);
  });

  it('Q&A: with the Leader already at 0 power it can still be activated, the Leader ends at -5000', () => {
    const g = game({ characters: [IGARAM, IGARAM, IGARAM] });
    const [a, b] = [g.find('p1', 'characters', IGARAM, 0), g.find('p1', 'characters', IGARAM, 1)];
    activate(g, a);
    chooseNone(g);
    anyOrder(g);
    expect(g.power(g.leader('p1'))).toBe(0);
    expect(canActivate(g, b)).toBe(true);
    activate(g, b);
    chooseNone(g);
    anyOrder(g);
    expect(g.power(g.leader('p1'))).toBe(-5000);
  });
});
