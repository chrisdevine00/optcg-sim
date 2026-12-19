/**
 * OP08-057 King (Leader, Blue/Purple, 5000, 4 Life, type Animal Kingdom Pirates).
 *
 * Card text (cards/data):
 *   "[Activate:Main] [Once Per Turn] DON!! −2 (You may return the specified number of DON!! cards
 *    from your field to your DON!! deck.): Choose one:
 *    • If you have 5 or less cards in your hand, draw 1 card.
 *    • Give up to 1 of your opponent's Characters −2 cost during this turn."
 *
 * Rules: DON!! −N is a cost: the DON!! go back to the DON!! deck (CR 6-5-5-2?), and it cannot be
 * paid without N DON!! on the field. The modes are listed in text order: option 0 draws, option 1
 * lowers a cost. "During this turn" ends with the turn.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  donOf,
  kind,
  payDon,
} from './kit.ts';
import { endTurn } from '../helpers.ts';
import { hand, myTurn, optionIds, pickOpt, RED, SC, side } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';

const KING = 'OP08-057';
const PURPLE = 'ST05-007';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(KING, PURPLE, {
      hand: [SC.hajrudin, SC.sai],
      deck: [SC.marco, SC.thatch, SC.kingdew, SC.sai],
      costArea: { active: 2, rested: 1 },
      ...p1,
    }),
    side(SC.luffy, RED, { characters: [SC.thatch, SC.sai], ...p2 }),
  );
}

function start(g: ReturnType<typeof game>) {
  activate(g, g.leader('p1'));
  // paying DON!! -2, if the engine asks which: active first
  if (kind(g) === 'choose' && optionIds(g).length === 0) payDon(g, 2, 'costActive');
}

describe('OP08-057 King: [Activate: Main] [Once Per Turn] DON!! −2: choose one (draw if hand <= 5 / −2 cost)', () => {
  it('offers two modes', () => {
    const g = game();
    start(g);
    expect(optionIds(g)).toHaveLength(2);
  });

  it('DON!! −2 is paid: two DON!! go back to the DON!! deck', () => {
    const g = game();
    const before = donOf(g, 'p1');
    start(g);
    pickOpt(g, optionIds(g)[0]!);
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck + 2);
    expect(after.active + after.rested + after.given).toBe(
      before.active + before.rested + before.given - 2,
    );
  });

  it('draw mode: with 5 or less cards in hand, draws 1', () => {
    const g = game();
    start(g);
    pickOpt(g, optionIds(g)[0]!);
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(hand(g, 'p1')).toContain(SC.marco);
  });

  it('draw mode: the limit is "5 or less", so 5 cards in hand still draws', () => {
    const g = game({ hand: [SC.sai, SC.sai, SC.sai, SC.sai, SC.sai] });
    start(g);
    pickOpt(g, optionIds(g)[0]!);
    expect(hand(g, 'p1')).toHaveLength(6);
  });

  it('draw mode: with 6 cards in hand nothing is drawn', () => {
    const g = game({ hand: [SC.sai, SC.sai, SC.sai, SC.sai, SC.sai, SC.sai] });
    start(g);
    pickOpt(g, optionIds(g)[0]!);
    expect(hand(g, 'p1')).toHaveLength(6);
  });

  it('cost mode: an opposing Character gets −2 cost (Thatch 6 -> 4)', () => {
    const g = game();
    start(g);
    pickOpt(g, optionIds(g)[1]!);
    const thatch = g.find('p2', 'characters', SC.thatch);
    choose(g, [thatch]);
    expect(g.card(thatch).cost).toBe(4);
    expect(g.card(g.find('p2', 'characters', SC.sai)).cost).toBe(2);
  });

  it('cost mode: only the opponent’s Characters are offered; "up to 1" lets me choose none', () => {
    const g = game();
    start(g);
    pickOpt(g, optionIds(g)[1]!);
    expect(choiceCards(g)).toEqual([SC.thatch, SC.sai].sort());
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', SC.thatch)).cost).toBe(6);
  });

  it('cost mode: "during this turn": the cost is back after the turn ends', () => {
    const g = game();
    start(g);
    pickOpt(g, optionIds(g)[1]!);
    const thatch = g.find('p2', 'characters', SC.thatch);
    choose(g, [thatch]);
    endTurn(g);
    expect(g.card(thatch).cost).toBe(6);
  });

  it('DON!! −2 cannot be paid with fewer than 2 DON!! on the field', () => {
    const g = game({ costArea: { active: 1, rested: 0 } });
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('[Once Per Turn]: not offered again in the same turn', () => {
    const g = game({ costArea: { active: 4, rested: 0 } });
    start(g);
    pickOpt(g, optionIds(g)[0]!);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });
});
