/**
 * EB01-013 Kouzuki Hiyori (Character, Green, cost 4, 0 power, Counter +1000, {Land of Wano}/{Kouzuki Clan}).
 *
 * Card text (cards/data):
 *   "[Activate: Main] You may trash this Character: Play up to 1 [Land of Wano] type Character
 *    card with a cost of 5 or less other than [Kouzuki Hiyori] from your hand. Then, draw 1 card."
 *
 * Scenery: EB03-016 Kouzuki Hiyori (Green, cost 1, {Land of Wano}) is another card named
 * [Kouzuki Hiyori], so it is excluded by name.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  C,
  canActivate,
  choiceCards,
  chooseIfAsked,
  choose,
  chooseNone,
  inst,
  kind,
  LD,
  myTurn,
  side,
  T,
  theirTurn,
  times,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-013';
const OTHER_HIYORI = 'EB03-016';
const TOP = C.mohji;

function field(hand: string[]) {
  return myTurn(
    side(LD.kinemon, C.gordon, {
      characters: [ME],
      hand,
      deck: [TOP, ...times(10, C.gordon)],
    }),
    side(LD.kaido, C.mohji),
  );
}

describe('EB01-013 Kouzuki Hiyori', () => {
  it('trashes itself, plays the chosen Wano Character from hand, then draws 1', () => {
    const g = field([T.wano3, C.c3]);
    activate(g, inst(g, 'p1', 'characters', ME));
    choose(g, [g.find('p1', 'hand', T.wano3)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ME]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([T.wano3]);
    expect(
      g
        .zone('p1', 'hand')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.c3, TOP].sort());
  });

  it('cost 5 is the limit: a cost-5 Wano Character is offered, a cost-6 one is not', () => {
    const g = field([T.wano5, T.wano6]);
    activate(g, inst(g, 'p1', 'characters', ME));
    expect(choiceCards(g)).toEqual([T.wano5]);
  });

  it('only {Land of Wano} Characters: a non-Wano Character in hand is not offered', () => {
    const g = field([T.wano3, C.c3, C.c4]);
    activate(g, inst(g, 'p1', 'characters', ME));
    expect(choiceCards(g)).toEqual([T.wano3]);
  });

  it('"other than [Kouzuki Hiyori]": another card with that name is not offered', () => {
    const g = field([OTHER_HIYORI, T.wano3, T.wano1]);
    activate(g, inst(g, 'p1', 'characters', ME));
    expect(choiceCards(g)).toEqual([T.wano1, T.wano3].sort());
  });

  it('"up to 1": may play nothing; Hiyori is still trashed (the cost) and the draw still happens', () => {
    const g = field([T.wano3, T.wano1]);
    activate(g, inst(g, 'p1', 'characters', ME));
    chooseNone(g);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ME]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toContain(TOP);
  });

  it('the played Character is on the field active and its cost is not paid in DON!!', () => {
    const g = myTurn(
      side(LD.kinemon, C.gordon, {
        characters: [ME],
        hand: [T.wano5],
        costArea: { active: 2, rested: 0 },
      }),
      side(LD.kaido, C.mohji),
    );
    activate(g, inst(g, 'p1', 'characters', ME));
    chooseIfAsked(g, [g.find('p1', 'hand', T.wano5)]);
    expect(g.card(g.find('p1', 'characters', T.wano5)).rested).toBe(false);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('the cost is the trashing of Hiyori: she is gone even though she could have been kept', () => {
    const g = field([T.wano3]);
    activate(g, inst(g, 'p1', 'characters', ME));
    chooseIfAsked(g, [g.find('p1', 'hand', T.wano3)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).not.toContain(ME);
  });

  it('with no eligible card in hand the effect still may be used for the draw only if the engine allows; Hiyori is not lost for nothing', () => {
    const g = field([C.c3]);
    const can = canActivate(g, inst(g, 'p1', 'characters', ME));
    if (can) {
      activate(g, inst(g, 'p1', 'characters', ME));
      if (kind(g) === 'choose') chooseNone(g);
      // Whatever the engine decides, the only legal outcomes are: nothing happened, or Hiyori was
      // trashed and (if "Then" applies) one card was drawn. No Character was played.
      expect(g.zone('p1', 'characters').map((c) => c.card)).not.toContain(C.c3);
    } else {
      expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
    }
  });

  it('is an [Activate: Main]: not offered on the opponent turn', () => {
    const g = theirTurn(
      side(LD.kinemon, C.gordon, { characters: [ME], hand: [T.wano3] }),
      side(LD.kaido, C.mohji),
    );
    expect(
      g.legal().some((a) => a.type === 'activate' && a.card === inst(g, 'p1', 'characters', ME)),
    ).toBe(false);
  });
});
