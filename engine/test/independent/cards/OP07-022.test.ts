/**
 * OP07-022 Otama (Character, Green, cost 1, 0 power, Land of Wano).
 *
 * Card text (cards/data):
 *   "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 green [Land of Wano] type
 *    card other than [Otama] and add it to your hand. Then, place the rest at the bottom of your
 *    deck in any order."
 */
import { describe, expect, it } from 'vitest';
import { fill, play } from '../helpers.ts';
import {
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
import { L } from '../helpers.ts';

const OTAMA = 'OP07-022';
const GREEN = CARD.alvida;

function game(top: string[]) {
  return myTurn(
    side(L.greenKid, GREEN, {
      hand: [OTAMA],
      deck: [...top, ...fill(GREEN, 12)],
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

describe('OP07-022 Otama: [On Play] look at 5, add up to 1 green [Land of Wano] (not Otama), rest to the bottom', () => {
  it('happy path: Shinobu (green Land of Wano) goes to hand; the other 4 go to the bottom', () => {
    const g = game([VAN.mohji, CARD.shinobu, VAN.komachiyo, VAN.sai, VAN.marco]);
    play(g, g.find('p1', 'hand', OTAMA));
    choose(g, [g.find('p1', 'deck', CARD.shinobu)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARD.shinobu]);
    expect(hasEvent(g, 'CardRevealed', { card: CARD.shinobu })).toBe(true);
    expect(count(g, 'p1', 'deck')).toBe(16);
    expect(bottom(g, 4)).toEqual([VAN.mohji, VAN.komachiyo, VAN.sai, VAN.marco].sort());
  });

  it('only GREEN [Land of Wano] cards are offered: a red Land of Wano and a green non-Wano card are not', () => {
    const g = game([CARD.komachiyo, GREEN, CARD.shinobu, CARD.otsuru, VAN.marco]);
    play(g, g.find('p1', 'hand', OTAMA));
    expect(choiceCards(g).sort()).toEqual([CARD.otsuru, CARD.shinobu].sort());
  });

  it('"other than [Otama]": another Otama in the top 5 is not offered', () => {
    const g = game([OTAMA, CARD.shinobu, VAN.sai, VAN.marco, VAN.mohji]);
    play(g, g.find('p1', 'hand', OTAMA));
    expect(choiceCards(g)).toEqual([CARD.shinobu]);
  });

  it('"up to 1": choosing nothing sends all 5 looked-at cards to the bottom', () => {
    const g = game([CARD.shinobu, CARD.otsuru, VAN.sai, VAN.marco, VAN.mohji]);
    play(g, g.find('p1', 'hand', OTAMA));
    chooseNone(g);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([]);
    expect(bottom(g, 5)).toEqual([CARD.shinobu, CARD.otsuru, VAN.sai, VAN.marco, VAN.mohji].sort());
    expect(count(g, 'p1', 'deck')).toBe(17);
  });

  it('only 1 card is added even when 2 qualify; the other goes to the bottom', () => {
    const g = game([CARD.shinobu, CARD.otsuru, VAN.sai, VAN.marco, VAN.mohji]);
    play(g, g.find('p1', 'hand', OTAMA));
    choose(g, [g.find('p1', 'deck', CARD.otsuru)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARD.otsuru]);
    expect(bottom(g, 4)).toContain(CARD.shinobu);
  });

  it('only the top 5 are looked at: a qualifying 6th card is not offered', () => {
    const g = game([VAN.sai, VAN.marco, VAN.mohji, VAN.sai, VAN.marco, CARD.shinobu]);
    play(g, g.find('p1', 'hand', OTAMA));
    expect(choiceCards(g)).toEqual([]);
  });

  it('with no qualifying card in the top 5 the hand is unchanged and the 5 cards go to the bottom', () => {
    const g = game([VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin, VAN.kingdew]);
    play(g, g.find('p1', 'hand', OTAMA));
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([]);
    expect(bottom(g, 5)).toEqual([VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin, VAN.kingdew].sort());
  });

  it('Otama itself is on the field with 0 power after playing', () => {
    const g = game([CARD.shinobu, VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin]);
    play(g, g.find('p1', 'hand', OTAMA));
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'characters')).toEqual([OTAMA]);
    expect(g.power(g.find('p1', 'characters', OTAMA))).toBe(0);
  });

  it('the cards left on top after the 5 are untouched (deck order beyond the look)', () => {
    const g = game([VAN.sai, VAN.marco, VAN.mohji, VAN.hajrudin, VAN.kingdew]);
    play(g, g.find('p1', 'hand', OTAMA));
    settleYes(g, 'p1');
    expect(g.zone('p1', 'deck')[0]!.card).toBe(GREEN);
  });
});
