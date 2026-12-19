/**
 * OP07-046 Sengoku (Character, Blue, cost 1, 2000, Navy).
 *
 * Card text (cards/data):
 *   "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 [The Seven Warlords of the
 *    Sea] type card and add it to your hand. Then, place the rest at the bottom of your deck in any
 *    order."
 */
import { describe, expect, it } from 'vitest';
import { fill, play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  hasEvent,
  myTurn,
  RED,
  settleYes,
  sortedIds,
  VAN,
} from './kit.ts';
import { CARD, LEAD, side } from './helpers-op07-ind-g1.ts';

const SENGOKU = 'OP07-046';

function game(top: string[]) {
  return myTurn(
    side(LEAD.crocodile, BLUE, {
      hand: [SENGOKU],
      deck: [...top, ...fill(BLUE, 12)],
      costArea: { active: 1, rested: 0 },
    }),
    side(LEAD.luffy, RED),
  );
}

const bottom = (g: ReturnType<typeof game>, n: number) =>
  g
    .zone('p1', 'deck')
    .slice(-n)
    .map((c) => c.card)
    .sort();

describe('OP07-046 Sengoku: [On Play] look at 5, add up to 1 [The Seven Warlords of the Sea], rest to the bottom', () => {
  it('happy path: Edward Weevil goes to hand (revealed); the other 4 go to the bottom', () => {
    const g = game([VAN.sai, CARD.weevil, VAN.marco, VAN.hajrudin, VAN.kingdew]);
    play(g, g.find('p1', 'hand', SENGOKU));
    choose(g, [g.find('p1', 'deck', CARD.weevil)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARD.weevil]);
    expect(hasEvent(g, 'CardRevealed', { card: CARD.weevil })).toBe(true);
    expect(count(g, 'p1', 'deck')).toBe(16);
    expect(bottom(g, 4)).toEqual([VAN.sai, VAN.marco, VAN.hajrudin, VAN.kingdew].sort());
  });

  it('only Seven Warlords cards are offered: a non-Warlord Blue card is not', () => {
    const g = game([BLUE, CARD.weevil, CARD.jinbe2, CARD.merry1, VAN.marco]);
    play(g, g.find('p1', 'hand', SENGOKU));
    expect(choiceCards(g).sort()).toEqual([CARD.weevil, CARD.jinbe2].sort());
  });

  it('there is no cost limit: a cost 6 Seven Warlords Character is offered', () => {
    const g = game([CARD.mihawk6, VAN.marco, VAN.sai, VAN.mohji, VAN.hajrudin]);
    play(g, g.find('p1', 'hand', SENGOKU));
    expect(choiceCards(g)).toEqual([CARD.mihawk6]);
  });

  it('"up to 1": choosing nothing sends all 5 to the bottom', () => {
    const g = game([CARD.weevil, CARD.jinbe2, VAN.sai, VAN.marco, VAN.mohji]);
    play(g, g.find('p1', 'hand', SENGOKU));
    chooseNone(g);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([]);
    expect(count(g, 'p1', 'deck')).toBe(17);
  });

  it('only 1 card is added when 2 Seven Warlords are in the top 5', () => {
    const g = game([CARD.weevil, CARD.jinbe2, VAN.sai, VAN.marco, VAN.mohji]);
    play(g, g.find('p1', 'hand', SENGOKU));
    choose(g, [g.find('p1', 'deck', CARD.jinbe2)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARD.jinbe2]);
    expect(bottom(g, 4)).toContain(CARD.weevil);
  });

  it('only the top 5 are looked at: a Warlord in 6th place is not offered', () => {
    const g = game([VAN.sai, VAN.marco, VAN.mohji, VAN.sai, VAN.marco, CARD.weevil]);
    play(g, g.find('p1', 'hand', SENGOKU));
    expect(choiceCards(g)).toEqual([]);
  });

  it('with no Warlord in the top 5 the hand is unchanged', () => {
    const g = game([VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin, VAN.kingdew]);
    play(g, g.find('p1', 'hand', SENGOKU));
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([]);
    expect(count(g, 'p1', 'deck')).toBe(17);
  });

  it('Sengoku enters play with 2000 power', () => {
    const g = game([VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin, VAN.kingdew]);
    play(g, g.find('p1', 'hand', SENGOKU));
    settleYes(g, 'p1');
    expect(g.power(g.find('p1', 'characters', SENGOKU))).toBe(2000);
  });

  it('cards below the 5 looked at stay on top of the deck', () => {
    const g = game([VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin, VAN.kingdew]);
    play(g, g.find('p1', 'hand', SENGOKU));
    settleYes(g, 'p1');
    expect(g.zone('p1', 'deck')[0]!.card).toBe(BLUE);
  });
});
