/**
 * OP07-040 Crocodile (Character, Blue, cost 4, 5000, Baroque Works / Seven Warlords).
 *
 * Card text (cards/data):
 *   "[On Play] (1) (You may rest the specified number of DON!! cards in your cost area.): Return up
 *    to 1 Character with a cost of 2 or less to the owner's hand."
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  decline,
  donOf,
  myTurn,
  offered,
  payDon,
  RED,
  sortedIds,
  VAN,
  BLUE,
} from './kit.ts';
import { LEAD, side } from './helpers-op07-ind-g1.ts';

const CROC = 'OP07-040';

function game(
  opp: Parameters<typeof side>[2] = {},
  mine: Parameters<typeof side>[2] = {},
  active = 5,
) {
  return myTurn(
    side(LEAD.crocodile, BLUE, { hand: [CROC], costArea: { active, rested: 0 }, ...mine }),
    side(LEAD.luffy, RED, { characters: [VAN.komachiyo, VAN.sai, VAN.marco], ...opp }),
  );
}

function playCroc(g: ReturnType<typeof game>) {
  play(g, g.find('p1', 'hand', CROC));
}

describe('OP07-040 Crocodile: [On Play] (1): return up to 1 Character with cost 2 or less to the owner’s hand', () => {
  it('happy path: Sai (cost 2) returns to the opponent’s hand, 1 DON!! is rested to pay', () => {
    const g = game();
    playCroc(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.sai]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.komachiyo, VAN.marco].sort());
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 5 });
  });

  it('cost boundary: cost 1 and cost 2 are offered, cost 3 (Marco) is not', () => {
    const g = game();
    playCroc(g);
    accept(g);
    payDon(g, 1);
    expect(choiceCards(g).sort()).toEqual([VAN.komachiyo, VAN.sai].sort());
  });

  it('"Character": my own Characters with cost 2 or less are offered too, and return to my hand', () => {
    const g = game({}, { characters: [VAN.mohji] });
    playCroc(g);
    accept(g);
    payDon(g, 1);
    expect(choiceCards(g)).toContain(VAN.mohji);
    choose(g, [g.find('p1', 'characters', VAN.mohji)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.mohji]);
  });

  it('it returns to the OWNER’s hand: a Character of the opponent goes to the opponent, not to me', () => {
    const g = game();
    playCroc(g);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', VAN.komachiyo)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.komachiyo]);
  });

  it('the cost is optional: declining rests no DON!! and returns nothing', () => {
    const g = game();
    playCroc(g);
    decline(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 4 });
    expect(sortedIds(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('"up to 1": paying and choosing nobody returns nothing', () => {
    const g = game();
    playCroc(g);
    accept(g);
    payDon(g, 1);
    chooseNone(g);
    expect(sortedIds(g, 'p2', 'characters')).toHaveLength(3);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([]);
  });

  it('with exactly 4 active DON!! (all spent playing it) the (1) cannot be paid: not offered', () => {
    const g = game({}, {}, 4);
    playCroc(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(sortedIds(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('only 1 Character is returned even when several qualify', () => {
    const g = game();
    playCroc(g);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', VAN.komachiyo)]);
    expect(sortedIds(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('a Character that is rested may be chosen too (rested Characters of cost 2 or less)', () => {
    const g = game({ characters: [{ card: VAN.sai, rested: true }, VAN.marco] });
    playCroc(g);
    accept(g);
    payDon(g, 1);
    expect(choiceCards(g)).toEqual([VAN.sai]);
  });
});
