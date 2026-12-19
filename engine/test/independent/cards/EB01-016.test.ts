/**
 * EB01-016 Bingoh (Character, Green, cost 1, 0 power, Counter +1000, {Land of Wano}).
 *
 * Card text (cards/data):
 *   "[Activate: Main] You may rest this Character: K.O. up to 1 of your opponent's rested
 *    Characters with a cost of 1 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  C,
  canActivate,
  choiceCards,
  chooseIfAsked,
  chooseNone,
  inst,
  kind,
  LD,
  myTurn,
  side,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-016';

type P = string | { card: string; rested: boolean };
function field(oppChars: P[], meRested = false) {
  return myTurn(
    side(LD.kid, C.gordon, { characters: [meRested ? { card: ME, rested: true } : ME] }),
    side(LD.kaido, C.mohji, { characters: oppChars as never }),
  );
}

describe('EB01-016 Bingoh', () => {
  it('rests itself (the cost) and K.O.s a rested cost-1 Character', () => {
    const g = field([{ card: C.mohji, rested: true }]);
    activate(g, inst(g, 'p1', 'characters', ME));
    chooseIfAsked(g, [inst(g, 'p2', 'characters', C.mohji)]);
    expect(g.card(inst(g, 'p1', 'characters', ME)).rested).toBe(true);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([C.mohji]);
  });

  it('two rested cost-1 Characters are both offered', () => {
    const g = field([
      { card: C.otama, rested: true },
      { card: C.mohji, rested: true },
    ]);
    activate(g, inst(g, 'p1', 'characters', ME));
    expect(choiceCards(g)).toEqual([C.mohji, C.otama].sort());
  });

  it('only RESTED Characters: an active cost-1 Character is not a target', () => {
    const g = field([C.mohji, { card: C.sunny, rested: true }]);
    activate(g, inst(g, 'p1', 'characters', ME));
    chooseIfAsked(g, [inst(g, 'p2', 'characters', C.sunny)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([C.mohji]);
  });

  it('cost 1 or less only: a rested cost-2 Character is not a target', () => {
    const g = field([
      { card: C.c2, rested: true },
      { card: C.mohji, rested: true },
    ]);
    activate(g, inst(g, 'p1', 'characters', ME));
    chooseIfAsked(g, [inst(g, 'p2', 'characters', C.mohji)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([C.c2]);
  });

  it('"up to 1": may K.O. nobody (the cost is already paid)', () => {
    const g = field([
      { card: C.mohji, rested: true },
      { card: C.sunny, rested: true },
    ]);
    activate(g, inst(g, 'p1', 'characters', ME));
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(g.card(inst(g, 'p1', 'characters', ME)).rested).toBe(true);
  });

  it('a rested Bingoh cannot pay the rest cost: not activatable', () => {
    const g = field([{ card: C.mohji, rested: true }], true);
    expect(canActivate(g, inst(g, 'p1', 'characters', ME))).toBe(false);
  });

  it('no valid target: the effect has nothing to K.O. and Bingoh stays active or the game moves on safely', () => {
    const g = field([C.mohji]);
    if (canActivate(g, inst(g, 'p1', 'characters', ME))) {
      activate(g, inst(g, 'p1', 'characters', ME));
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([C.mohji]);
  });

  it('cannot be used a second time in the same turn (it is rested)', () => {
    const g = field([
      { card: C.mohji, rested: true },
      { card: C.sunny, rested: true },
    ]);
    activate(g, inst(g, 'p1', 'characters', ME));
    chooseIfAsked(g, [inst(g, 'p2', 'characters', C.mohji)]);
    expect(canActivate(g, inst(g, 'p1', 'characters', ME))).toBe(false);
  });
});
