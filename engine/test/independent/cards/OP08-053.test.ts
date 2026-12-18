/**
 * OP08-053 Thank You...for Loving Me!! (Event, Blue, cost 1, type Whitebeard Pirates).
 *
 * Card text: "[Main] If your Leader's type includes "Whitebeard Pirates", look at 3 cards from the
 * top of your deck; reveal up to 1 card with a type including "Whitebeard Pirates" or
 * [Monkey.D.Luffy] and add it to your hand. Then, place the rest at the top or bottom of your deck
 * in any order." [Trigger] "Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import { act, decision, play } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  LEAD,
  myTurn,
  outcomes,
  RED,
  side,
  theirTurn,
} from './kit.ts';
import { deckOf, handOf, LD, NO, snap, WB } from './helpers-op08-ind-g3.ts';

const EV = WB.thankYou;

function game(top: string[], leader: string = LD.marco) {
  const g = myTurn(
    side(leader, NO.mohji1, {
      hand: [EV],
      deck: [...top, NO.mohji1, NO.mohji1],
      costArea: { active: 1, rested: 0 },
    }),
    side(LEAD.luffy, RED),
  );
  play(g, g.find('p1', 'hand', EV));
  return g;
}

describe('OP08-053 Thank You...for Loving Me!!: [Main] look at 3, add a Whitebeard Pirates or [Monkey.D.Luffy] card', () => {
  it('happy path: the Whitebeard Pirates card among the top 3 goes to the hand', () => {
    const g = game([NO.sai2, WB.atmos4, NO.hajrudin4]);
    const pick = g.zone('p1', 'deck').find((c) => c.card === WB.atmos4)!.instance;
    choose(g, [pick]);
    expect(handOf(g)).toEqual([WB.atmos4]);
  });

  it('a Character named [Monkey.D.Luffy] is also offered, and only the matching cards', () => {
    const g = game([NO.sai2, NO.luffyChar7, WB.atmos4]);
    expect(choiceCards(g)).toEqual([NO.luffyChar7, WB.atmos4].sort());
  });

  it('"type includes": Whitebeard Pirates Allies and Former Whitebeard Pirates are offered', () => {
    const g = game([WB.oars7, WB.marcoFormer3, NO.sai2]);
    expect(choiceCards(g)).toEqual([WB.marcoFormer3, WB.oars7].sort());
  });

  it('only the top 3 are looked at: a Whitebeard card in 4th place is not offered', () => {
    const g = game([NO.sai2, NO.hajrudin4, NO.sterry2, WB.atmos4]);
    expect(choiceCards(g)).toEqual([]);
  });

  it('"up to 1": once one card is picked no second card can be picked, even with three matches', () => {
    const g = game([WB.atmos4, WB.jil4, WB.namule3]);
    expect(choiceCards(g)).toHaveLength(3);
    act(g, { type: 'pick', choice: g.zone('p1', 'deck')[0]!.instance });
    expect(choiceCards(g)).toEqual([]);
    const ends = outcomes(g, 'p1', (b) => handOf(b).join(','));
    expect(ends).toEqual(new Set([WB.atmos4]));
  });

  it('choosing none adds nothing; the three cards stay in the deck', () => {
    const g = game([WB.atmos4, NO.sai2, NO.hajrudin4]);
    chooseNone(g);
    expect(handOf(g)).toEqual([]);
    const ends = outcomes(g, 'p1', (b) => `${handOf(b).join(',')}|${deckOf(b).length}`);
    expect(ends).toEqual(new Set(['|5']));
  });

  it('every way of placing the rest keeps the other cards in the deck and the chosen one in hand', () => {
    const g = game([NO.sai2, WB.atmos4, NO.hajrudin4]);
    const pick = g.zone('p1', 'deck').find((c) => c.card === WB.atmos4)!.instance;
    choose(g, [pick]);
    const ends = outcomes(g, 'p1', snap);
    expect(ends.size).toBeGreaterThan(1);
    for (const e of ends) {
      const [hand, deck] = e.split('|');
      expect(hand).toBe(WB.atmos4);
      expect(deck!.split(',').sort()).toEqual([NO.hajrudin4, NO.mohji1, NO.mohji1, NO.sai2].sort());
    }
  });

  it('the condition is checked on the Leader: a non-Whitebeard Leader looks at nothing and adds nothing', () => {
    const g = game([WB.atmos4, WB.jil4, WB.namule3], LD.croc);
    expect(decision(g)).toMatchObject({ kind: 'main' });
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)[0]).toBe(WB.atmos4);
  });

  it('[Trigger] Draw 1 card: revealed from Life on the opponent’s turn, it draws 1', () => {
    const g = theirTurn(
      side(LD.croc, NO.mohji1, {
        life: [EV, NO.mohji1, NO.mohji1],
        deck: [NO.sai2, NO.mohji1, NO.mohji1],
      }),
      side(LEAD.luffy, RED),
    );
    act(g, { type: 'attack', attacker: g.leader('p2'), target: g.leader('p1') });
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    expect(handOf(g)).toEqual([NO.sai2]);
    expect(g.life('p1')).toBe(2);
  });
});
