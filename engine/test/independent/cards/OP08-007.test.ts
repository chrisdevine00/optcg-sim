/**
 * OP08-007 Tony Tony.Chopper (Character, Red, cost 3, 5000, no Counter, types Animal / Straw Hat
 * Crew / Drum Kingdom).
 *
 * Card text (cards/data):
 *   "[Your Turn] [On Play]/[When Attacking] Look at 5 cards from the top of your deck and play up to
 *    1 [Animal] type Character card with 4000 power or less rested. Then, place the rest at the
 *    bottom of your deck in any order."
 *
 * Rules: looked-at cards stay in the deck until moved (CR 11-3-2); "up to 1" (CR 8-4-4-1); the card
 * is played rested; the rest go to the bottom in an order the player chooses. [Your Turn] limits
 * both triggers to the owner's turn (CR 8-3-2-4).
 * Scenery: ST12-004 Humandrill (Animal, 5000), OP04-062 Bananagator (Animal, 7000), OP03-035 Momoo
 * (Animal, 4000), ST01-003 Karoo (Animal, 3000).
 */
import { describe, expect, it } from 'vitest';
import { attack, noDefence, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import { board, myTurn, orderCards, RED, SC, side } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const CHOPPER = 'OP08-007';
const HUMAN = 'ST12-004';
const MOMOO = 'OP03-035';
const BANANA = SC.banana;
const KAROO = SC.karoo;

// Top first: positions 1-5 are looked at; Karoo is 6th and Hajrudin 7th.
const DECK = [SC.marco, SC.sai, HUMAN, BANANA, MOMOO, KAROO, SC.hajrudin];

function onPlay(p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, RED, { hand: [CHOPPER], deck: DECK, costArea: { active: 3, rested: 0 }, ...p1 }),
    side(SC.crocodile, 'OP02-060', { characters: [SC.hajrudin] }),
  );
  play(g, g.find('p1', 'hand', CHOPPER));
  return g;
}

const deckIds = (g: TestGame) => g.zone('p1', 'deck').map((c) => c.card);

describe('OP08-007 Chopper: [Your Turn] [On Play]/[When Attacking] look at 5, play an Animal (power <= 4000) rested, rest to the bottom', () => {
  it('[On Play]: only an Animal Character with 4000 power or less is offered (not 5000, 7000, nor non-Animals)', () => {
    const g = onPlay();
    expect(choiceCards(g)).toEqual([MOMOO]);
    chooseNone(g);
  });

  it('only the top 5 cards are looked at: the Animal in 6th position is not offered', () => {
    const g = onPlay();
    expect(choiceCards(g)).not.toContain(KAROO);
    chooseNone(g);
  });

  it('the chosen Animal is played rested and leaves the deck', () => {
    const g = onPlay();
    choose(g, [g.find('p1', 'deck', MOMOO)]);
    orderCards(g, []);
    const momoo = g.find('p1', 'characters', MOMOO);
    expect(g.card(momoo).rested).toBe(true);
    expect(deckIds(g)).not.toContain(MOMOO);
  });

  it('"then" the other 4 go to the bottom, below the 2 cards that were not looked at', () => {
    const g = onPlay();
    choose(g, [g.find('p1', 'deck', MOMOO)]);
    orderCards(g, []);
    const deck = deckIds(g);
    expect(deck.slice(0, 2)).toEqual([KAROO, SC.hajrudin]);
    expect(deck.slice(2).sort()).toEqual([SC.marco, SC.sai, HUMAN, BANANA].sort());
  });

  it('"in any order": the placement order the player gives is kept (bottom card last)', () => {
    const g = onPlay();
    choose(g, [g.find('p1', 'deck', MOMOO)]);
    orderCards(g, [BANANA, HUMAN, SC.sai, SC.marco]);
    expect(deckIds(g).slice(2)).toEqual([BANANA, HUMAN, SC.sai, SC.marco]);
  });

  it('"up to 1": choosing none plays nothing and all 5 looked-at cards go to the bottom', () => {
    const g = onPlay();
    chooseNone(g);
    orderCards(g, []);
    expect(board(g, 'p1')).toEqual([CHOPPER]);
    const deck = deckIds(g);
    expect(deck.slice(0, 2)).toEqual([KAROO, SC.hajrudin]);
    expect(deck.slice(2).sort()).toEqual([SC.marco, SC.sai, HUMAN, BANANA, MOMOO].sort());
  });

  it('the fifth card is within the 5 looked at: an Animal there (Momoo) is offered', () => {
    const g = onPlay();
    expect(choiceCards(g)).toContain(MOMOO);
    chooseNone(g);
  });

  it('with no qualifying card among the 5, nothing is played and the 5 go to the bottom', () => {
    const g = onPlay({ deck: [SC.marco, SC.sai, HUMAN, BANANA, SC.thatch, KAROO, SC.hajrudin] });
    if (kind(g) === 'choose') chooseNone(g);
    orderCards(g, []);
    expect(board(g, 'p1')).toEqual([CHOPPER]);
    expect(deckIds(g).slice(0, 2)).toEqual([KAROO, SC.hajrudin]);
  });

  it('[When Attacking] (my turn): the same effect happens when Chopper attacks', () => {
    const g = myTurn(
      side(SC.luffy, RED, { characters: [CHOPPER], deck: DECK }),
      side(SC.crocodile, 'OP02-060'),
    );
    attack(g, g.find('p1', 'characters', CHOPPER), g.leader('p2'));
    expect(choiceCards(g)).toEqual([MOMOO]);
    choose(g, [g.find('p1', 'deck', MOMOO)]);
    orderCards(g, []);
    noDefence(g);
    expect(g.card(g.find('p1', 'characters', MOMOO)).rested).toBe(true);
    expect(deckIds(g).slice(0, 2)).toEqual([KAROO, SC.hajrudin]);
  });
});
