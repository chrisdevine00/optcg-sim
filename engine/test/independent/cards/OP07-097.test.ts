/**
 * OP07-097 Vegapunk (Leader, Yellow, 5000, 5 Life, Scientist / Egghead).
 *
 * Card text (cards/data):
 *   "This Leader cannot attack. [Activate: Main] [Once Per Turn] (1) (You may rest the specified
 *    number of DON!! cards in your cost area.): Select up to 1 [Egghead] type card with a cost of 5
 *    or less from your hand and play it or add it to the top of your Life cards face-up."
 *
 * Rulings: Q28 (an {Egghead} Event card in hand cannot be played or activated with this effect).
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import {
  abilities,
  activate,
  attackers,
  choiceCards,
  choose,
  chooseNone,
  count,
  donOf,
  myTurn,
  RED,
  sortedIds,
  VAN,
  canActivate,
} from './kit.ts';
import { CARD, LEAD, side } from './helpers-op07-ind-g1.ts';

const VEGAPUNK = 'OP07-097';
const YELLOW = VAN.ultiAkp;
const RAW_HEAT = 'ST29-015'; // Egghead Event, cost 1

function game(hand: string[], mine: Parameters<typeof side>[2] = {}, active = 3) {
  return myTurn(
    side(VEGAPUNK, YELLOW, { hand, costArea: { active, rested: 0 }, ...mine }),
    side(LEAD.luffy, RED),
  );
}

function mode(g: ReturnType<typeof game>, which: 'play' | 'life') {
  activate(g, g.leader('p1'));
  act(g, { type: 'pick', choice: { option: which === 'play' ? '0' : '1' } });
}

describe('OP07-097 Vegapunk: cannot attack; [Activate: Main] [Once Per Turn] (1): play or add to Life an [Egghead] card (cost ≤ 5)', () => {
  it('"This Leader cannot attack": the Leader is not among the legal attackers, a Character is', () => {
    const g = game([], { characters: [{ card: VAN.hajrudin }] });
    const att = attackers(g);
    expect(att).not.toContain(g.leader('p1'));
    expect(att).toContain(g.find('p1', 'characters', VAN.hajrudin));
  });

  it('play: Franky (Egghead, cost 5) enters the field, 1 DON!! rested', () => {
    const g = game([CARD.eggFranky5]);
    mode(g, 'play');
    choose(g, [g.find('p1', 'hand', CARD.eggFranky5)]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([CARD.eggFranky5]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
  });

  it('Life: the card goes on top of the Life cards, face up, Life 4 → 5', () => {
    const g = game([CARD.vegaForce]);
    mode(g, 'life');
    choose(g, [g.find('p1', 'hand', CARD.vegaForce)]);
    expect(count(g, 'p1', 'life')).toBe(5);
    const top = g.zone('p1', 'life')[0]!;
    expect(top.card).toBe(CARD.vegaForce);
    expect(top.faceUp).toBe(true);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([]);
  });

  it('cost boundary: cost 4 and 5 [Egghead] cards are offered, cost 6 is not', () => {
    const g = game([CARD.vegaForce, CARD.eggFranky5, CARD.eggStussy6]);
    mode(g, 'play');
    expect(choiceCards(g).sort()).toEqual([CARD.vegaForce, CARD.eggFranky5].sort());
  });

  it('only [Egghead] type cards are offered: a non-Egghead Character is not', () => {
    const g = game([VAN.hajrudin, CARD.vegaForce]);
    mode(g, 'play');
    expect(choiceCards(g)).toEqual([CARD.vegaForce]);
  });

  it('Q28: an {Egghead} Event card in hand is not offered to be played', () => {
    const g = game([RAW_HEAT, CARD.vegaForce]);
    mode(g, 'play');
    expect(choiceCards(g)).toEqual([CARD.vegaForce]);
  });

  it('[Once Per Turn]: a second activation is not offered', () => {
    const g = game([CARD.vegaForce, CARD.eggFranky5]);
    mode(g, 'play');
    choose(g, [g.find('p1', 'hand', CARD.vegaForce)]);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('cost (1): with no active DON!! the ability cannot be activated', () => {
    const g = game([CARD.vegaForce], {}, 0);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('"up to 1": choosing no card plays nothing and adds nothing to Life', () => {
    const g = game([CARD.vegaForce]);
    mode(g, 'play');
    chooseNone(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([]);
    expect(count(g, 'p1', 'life')).toBe(4);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARD.vegaForce]);
  });
});
