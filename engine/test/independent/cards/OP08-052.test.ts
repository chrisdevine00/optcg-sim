/**
 * OP08-052 Portgas.D.Ace (Character, Blue, cost 5, 6000, Counter +1000, Special, type Whitebeard Pirates).
 *
 * Card text: "[On Play] Reveal 1 card from the top of your deck and play up to 1 Character card with a
 * type including "Whitebeard Pirates" and a cost of 4 or less. Then, place the rest at the top or
 * bottom of your deck."
 *
 * Rules: "up to 1" may be none (CR 8-4-4-1); a played card leaves the deck, so "the rest" is
 * nothing in that case.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  hasEvent,
  LEAD,
  myTurn,
  outcomes,
  RED,
  side,
} from './kit.ts';
import { charsOf, deckOf, LD, NO, pickOpt, snap, WB } from './helpers-op08-ind-g3.ts';

const ACE = 'OP08-052';

function game(top: string[]) {
  const g = myTurn(
    side(LD.croc, NO.mohji1, {
      hand: [ACE],
      deck: [...top, NO.mohji1, NO.mohji1],
      costArea: { active: 5, rested: 0 },
    }),
    side(LEAD.luffy, RED),
  );
  play(g, g.find('p1', 'hand', ACE));
  return g;
}

describe('OP08-052 Portgas.D.Ace: [On Play] reveal 1, play a Whitebeard Pirates Character cost 4 or less', () => {
  it('a cost-4 Whitebeard Pirates Character on top is offered and played', () => {
    const g = game([WB.atmos4]);
    expect(choiceCards(g)).toEqual([WB.atmos4]);
    choose(g, [g.zone('p1', 'deck')[0]!.instance]);
    expect(charsOf(g)).toEqual([ACE, WB.atmos4].sort());
    expect(deckOf(g)).toEqual([NO.mohji1, NO.mohji1]);
  });

  it('a cost-3 Whitebeard Pirates Character is also playable (cost 4 or less)', () => {
    const g = game([WB.namule3]);
    expect(choiceCards(g)).toEqual([WB.namule3]);
  });

  it('a cost-5 Whitebeard Pirates Character is not playable; it is placed top or bottom', () => {
    const g = game([WB.kingdew5]);
    expect(choiceCards(g)).toEqual([]);
    const ends = outcomes(g, 'p1', snap);
    expect(ends).toEqual(
      new Set([
        `|${WB.kingdew5},${NO.mohji1},${NO.mohji1}|${ACE}|`,
        `|${NO.mohji1},${NO.mohji1},${WB.kingdew5}|${ACE}|`,
      ]),
    );
  });

  it('a cheap card that is not Whitebeard Pirates is not playable', () => {
    const g = game([NO.sai2]);
    expect(choiceCards(g)).toEqual([]);
    pickOpt(g, 'top');
    expect(charsOf(g)).toEqual([ACE]);
  });

  it('"up to 1": declining leaves the card in the deck and plays nothing', () => {
    const g = game([WB.atmos4]);
    chooseNone(g);
    pickOpt(g, 'top');
    expect(charsOf(g)).toEqual([ACE]);
    expect(deckOf(g)[0]).toBe(WB.atmos4);
  });

  it('a Whitebeard Pirates Event is not a Character: it cannot be played', () => {
    const g = game([WB.brand]);
    expect(choiceCards(g)).toEqual([]);
  });

  it('"type includes": a Former Whitebeard Pirates Character (cost 3) is playable', () => {
    const g = game([WB.marcoFormer3]);
    expect(choiceCards(g)).toEqual([WB.marcoFormer3]);
  });

  it('the revealed card is revealed to both players', () => {
    const g = game([WB.atmos4]);
    expect(hasEvent(g, 'CardRevealed', { card: WB.atmos4 })).toBe(true);
  });

  it('after the Character is played, nothing is left to place: the effect ends with no top/bottom question', () => {
    const g = game([WB.atmos4]);
    choose(g, [g.zone('p1', 'deck')[0]!.instance]);
    expect(
      g
        .legal()
        .some((a) => a.type === 'pick' && typeof a.choice === 'object' && 'option' in a.choice),
    ).toBe(false);
  });
});
