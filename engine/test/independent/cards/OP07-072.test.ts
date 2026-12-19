/**
 * OP07-072 Porche (Character, Purple, cost 3, 5000, Foxy Pirates).
 *
 * Card text (cards/data):
 *   "[On Play] DON!! −1 (You may return the specified number of DON!! cards from your field to your
 *    DON!! deck.): Look at 5 cards from the top of your deck; reveal up to 1 [Foxy Pirates] type
 *    card and add it to your hand. Then, place the rest at the bottom of your deck in any order and
 *    play up to 1 purple Character card with 4000 power or less from your hand."
 */
import { describe, expect, it } from 'vitest';
import { fill, play } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  count,
  decline,
  donOf,
  myTurn,
  offered,
  payDon,
  RED,
  settleYes,
  sortedIds,
  VAN,
} from './kit.ts';
import { CARD, LEAD, PURPLE, side } from './helpers-op07-ind-g1.ts';

const PORCHE = 'OP07-072';
const GINA = 'OP07-065'; // purple Foxy Pirates Character, 0 power
const GORDON = PURPLE; // purple, 3000
const SOLITAIRE = 'OP02-077'; // purple, 5000
const FOXY_LEADER = 'OP07-059';

function game(top: string[], hand: string[] = [], active = 5) {
  return myTurn(
    side(FOXY_LEADER, PURPLE, {
      hand: [PORCHE, ...hand],
      deck: [...top, ...fill(PURPLE, 12)],
      costArea: { active, rested: 0 },
    }),
    side(LEAD.luffy, RED),
  );
}

function start(g: ReturnType<typeof game>) {
  play(g, g.find('p1', 'hand', PORCHE));
  expect(offered(g, 'p1')).toBe(true);
  accept(g);
  payDon(g, 1);
}

describe('OP07-072 Porche: [On Play] DON!! −1: look at 5, add up to 1 [Foxy Pirates], bottom the rest, play up to 1 purple Character (≤ 4000)', () => {
  it('happy path: Komei goes to hand; DON!! −1 returned to the deck', () => {
    const g = game([CARD.komei, VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin]);
    start(g);
    // 5 DON!! on the field before; 1 returned by DON!! −1: the DON!! deck goes 5 → 6.
    expect(donOf(g, 'p1').deck).toBe(6);
    choose(g, [g.find('p1', 'deck', CARD.komei)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toContain(CARD.komei);
    expect(count(g, 'p1', 'deck')).toBe(16);
  });

  it('only [Foxy Pirates] cards are offered from the top 5', () => {
    const g = game([CARD.komei, GORDON, CARD.itomimizu, VAN.marco, VAN.mohji]);
    start(g);
    expect(choiceCards(g).sort()).toEqual([CARD.itomimizu, CARD.komei].sort());
  });

  it('then plays up to 1 purple Character with 4000 power or less from hand: 3000 yes, 5000 no', () => {
    const g = game([VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin, VAN.kingdew], [GORDON, SOLITAIRE]);
    start(g);
    chooseNone(g); // no Foxy card to add
    settleYes(g, 'p1');
    // The play choice, if still pending, offers only the 3000 purple Character.
    expect(sortedIds(g, 'p1', 'characters')).toEqual([GORDON, PORCHE].sort());
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SOLITAIRE]);
  });

  it('the card added by this effect can itself be the one played (Gina: purple, 0 power)', () => {
    const g = game([GINA, VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin]);
    start(g);
    choose(g, [g.find('p1', 'deck', GINA)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'characters')).toContain(GINA);
  });

  it('a non-purple Character with low power is not played', () => {
    const g = game([VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin, VAN.kingdew], [VAN.komachiyo]);
    start(g);
    chooseNone(g);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'characters')).toEqual([PORCHE]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.komachiyo]);
  });

  it('"DON!! −1" is a cost: declining it skips the whole effect', () => {
    const g = game([CARD.komei, VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin], [GORDON]);
    play(g, g.find('p1', 'hand', PORCHE));
    decline(g);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([GORDON]);
    expect(count(g, 'p1', 'deck')).toBe(17);
  });

  it('DON!! −1 may return a DON!! that was rested to pay for Porche (3 DON!! total, all rested)', () => {
    const g = game([CARD.komei, VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin], [], 3);
    play(g, g.find('p1', 'hand', PORCHE));
    expect(offered(g, 'p1')).toBe(true);
  });

  it('only the top 5 are looked at: a Foxy Pirates card in 6th place is not offered', () => {
    const g = game([VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin, VAN.kingdew, CARD.komei]);
    start(g);
    expect(choiceCards(g)).toEqual([]);
  });

  it('only 1 Foxy Pirates card is added even when 2 are in the top 5', () => {
    const g = game([CARD.komei, CARD.itomimizu, VAN.marco, VAN.mohji, VAN.hajrudin]);
    start(g);
    choose(g, [g.find('p1', 'deck', CARD.komei)]);
    settleYes(g, 'p1');
    expect(
      sortedIds(g, 'p1', 'hand').filter((c) => c === CARD.komei || c === CARD.itomimizu),
    ).toHaveLength(1);
  });
});
