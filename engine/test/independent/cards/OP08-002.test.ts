/**
 * OP08-002 Marco (Leader, Blue/Red, 5000, 4 Life, type Whitebeard Pirates).
 *
 * Card text (cards/data):
 *   "[DON!! x1] [Activate: Main] [Once Per Turn] Draw 1 card and place 1 card from your hand at the
 *    top or bottom of your deck. Then, give up to 1 of your opponent's Characters −2000 power during
 *    this turn."
 *
 * Rules: [DON!! xN] needs N DON!! given to the card (CR 8-3-2-5?; checked at activation). "Place 1
 * card" is mandatory when there is a card in hand; "up to 1" (CR 8-4-4-1) may be skipped; "during
 * this turn" ends at the end of the turn. "Then" resolves after the first part (CR 4-10-2).
 */
import { describe, expect, it } from 'vitest';
import { activate, canActivate, choiceCards, choose, chooseNone, kind, outcomes } from './kit.ts';
import { endTurn } from '../helpers.ts';
import {
  board,
  hand,
  myTurn,
  optionIds,
  pickCard,
  pickOpt,
  RED,
  SC,
  side,
  sideP,
} from './helpers-op08-ind-g1.ts';
import type { TestGame } from '../../fixtures/index.ts';
import type { PlayerSpec } from '@optcg/engine';

const MARCO = 'OP08-002';

// Deck top first: Sai, Marco(vanilla), Thatch. Hand: Hajrudin.
function game(p1: Partial<PlayerSpec> = {}, withDon = 1) {
  return myTurn(
    sideP({ card: MARCO, don: withDon }, RED, {
      deck: [SC.sai, SC.marco, SC.thatch, SC.kingdew],
      hand: [SC.hajrudin],
      costArea: { active: 2, rested: 0 },
      ...p1,
    }),
    side(SC.luffy, RED, { characters: [SC.marco, SC.thatch] }),
  );
}

const fp = (g: TestGame) =>
  `${hand(g, 'p1').join(',')}|${g
    .zone('p1', 'deck')
    .map((c) => c.card)
    .join(',')}`;

describe('OP08-002 Marco: [DON!! x1] [Activate: Main] [Once Per Turn] draw 1, place 1 on top/bottom, then −2000', () => {
  it('[DON!! x1]: with no DON!! given to the Leader the ability is not offered', () => {
    const g = game({}, 0);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('with 1 DON!! given it is offered', () => {
    const g = game();
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('draws the top card of the deck first: the hand then holds the old card and the drawn card to choose from', () => {
    const g = game();
    activate(g, g.leader('p1'));
    expect(kind(g)).toBe('choose');
    expect(hand(g, 'p1')).toEqual([SC.hajrudin, SC.sai].sort());
  });

  it('place at the bottom: the net hand is unchanged in size and the placed card is the deck’s last card', () => {
    const g = game();
    activate(g, g.leader('p1'));
    pickCard(g, g.find('p1', 'hand', SC.hajrudin));
    expect(optionIds(g).sort()).toEqual(['bottom', 'top']);
    pickOpt(g, 'bottom');
    chooseNone(g);
    expect(hand(g, 'p1')).toEqual([SC.sai]);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck[deck.length - 1]).toBe(SC.hajrudin);
    expect(deck[0]).toBe(SC.marco);
  });

  it('place at the top: the placed card is now the top of the deck', () => {
    const g = game();
    activate(g, g.leader('p1'));
    pickCard(g, g.find('p1', 'hand', SC.sai));
    pickOpt(g, 'top');
    chooseNone(g);
    expect(hand(g, 'p1')).toEqual([SC.hajrudin]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(SC.sai);
  });

  it('every reachable result keeps hand + deck constant (draw 1, place 1) and places one of the two hand cards', () => {
    const g = game();
    activate(g, g.leader('p1'));
    const sizes = outcomes(
      g,
      'p1',
      (b) => `${b.zone('p1', 'hand').length}/${b.zone('p1', 'deck').length}`,
    );
    expect(sizes).toEqual(new Set(['1/4']));
    const res = outcomes(g, 'p1', fp);
    // the placed card is either of the two; top or bottom: four end states
    expect(res.size).toBe(4);
  });

  it('"then" −2000: an opponent Character loses 2000 power (Thatch 8000 -> 6000)', () => {
    const g = game();
    activate(g, g.leader('p1'));
    pickCard(g, g.find('p1', 'hand', SC.sai));
    pickOpt(g, 'top');
    const thatch = g.find('p2', 'characters', SC.thatch);
    expect(choiceCards(g)).toEqual([SC.marco, SC.thatch].sort());
    choose(g, [thatch]);
    expect(g.power(thatch)).toBe(6000);
    expect(g.power(g.find('p2', 'characters', SC.marco))).toBe(5000);
  });

  it('"during this turn": the −2000 is gone once the turn ends', () => {
    const g = game();
    activate(g, g.leader('p1'));
    pickCard(g, g.find('p1', 'hand', SC.sai));
    pickOpt(g, 'top');
    const thatch = g.find('p2', 'characters', SC.thatch);
    choose(g, [thatch]);
    endTurn(g);
    expect(g.power(thatch)).toBe(8000);
  });

  it('[Once Per Turn]: not offered a second time in the same turn', () => {
    const g = game();
    activate(g, g.leader('p1'));
    pickCard(g, g.find('p1', 'hand', SC.sai));
    pickOpt(g, 'top');
    chooseNone(g);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('with no opponent Characters the draw and the placement still happen', () => {
    // an empty opposing board
    const h = myTurn(
      sideP({ card: MARCO, don: 1 }, RED, {
        deck: [SC.sai, SC.marco, SC.thatch],
        hand: [SC.hajrudin],
        costArea: { active: 2, rested: 0 },
      }),
      side(SC.luffy, RED),
    );
    expect(board(h, 'p2')).toEqual([]);
    activate(h, h.leader('p1'));
    pickCard(h, h.find('p1', 'hand', SC.hajrudin));
    pickOpt(h, 'top');
    if (kind(h) === 'choose') chooseNone(h);
    expect(kind(h)).toBe('main');
    expect(hand(h, 'p1')).toEqual([SC.sai]);
  });
});
