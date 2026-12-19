/**
 * EB01-011 Mini-Merry (Stage, Red, cost 1, {Straw Hat Crew}).
 *
 * Card text (cards/data):
 *   "[Activate: Main] You may rest this card and place 1 of your Characters with 1000 base power
 *    at the bottom of your deck: Draw 1 card."
 *
 * Q&A Q4: a Character with 1000 base power that has DON!! given (so 2000+ now) can be placed.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  C,
  canActivate,
  choiceCards,
  choose,
  chooseIfAsked,
  endTurn,
  inst,
  LD,
  myTurn,
  side,
  times,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-011';
const TOP = C.mohji;

function field(
  chars: Array<string | { card: string; don?: number; rested?: boolean }>,
  stageRested = false,
) {
  return myTurn(
    side(LD.luffy, C.gordon, {
      stage: stageRested ? { card: ME, rested: true } : ME,
      characters: chars as never,
      deck: [TOP, ...times(10, C.gordon)],
      hand: [],
    }),
    side(LD.kaido, C.mohji, { characters: [C.p1000] }),
  );
}

describe('EB01-011 Mini-Merry', () => {
  it('rests the Stage, puts the 1000-base Character at the bottom of the deck and draws 1', () => {
    const g = field([C.p1000]);
    const sterry = inst(g, 'p1', 'characters', C.p1000);
    activate(g, inst(g, 'p1', 'stage', ME));
    chooseIfAsked(g, [sterry]);
    expect(g.card(inst(g, 'p1', 'stage', ME)).rested).toBe(true);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck[deck.length - 1]).toBe(C.p1000);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([TOP]);
  });

  it('Q4: a 1000-base Character with DON!! given (current power 2000) is a valid cost', () => {
    const g = field([{ card: C.p1000, don: 1 }]);
    expect(g.power(inst(g, 'p1', 'characters', C.p1000))).toBe(2000);
    expect(canActivate(g, inst(g, 'p1', 'stage', ME))).toBe(true);
    const sterry = inst(g, 'p1', 'characters', C.p1000);
    activate(g, inst(g, 'p1', 'stage', ME));
    chooseIfAsked(g, [sterry]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('only 1000 BASE power counts: with a 2000-base Character beside it, only the 1000-base one can be placed', () => {
    const g = field([C.p1000, C.p2000]);
    const sterry = inst(g, 'p1', 'characters', C.p1000);
    activate(g, inst(g, 'p1', 'stage', ME));
    chooseIfAsked(g, [sterry]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.p2000]);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('no Character with 1000 base power: the cost cannot be paid, nothing is drawn', () => {
    const g = field([C.p2000, C.c3]);
    if (canActivate(g, inst(g, 'p1', 'stage', ME))) {
      activate(g, inst(g, 'p1', 'stage', ME));
    }
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
  });

  it("only my own Characters can be placed: the opponent's 1000-base Character does not make it usable", () => {
    const g = field([C.p2000]);
    expect(canActivate(g, inst(g, 'p1', 'stage', ME))).toBe(false);
  });

  it('with two eligible Characters the player picks which is placed; the other stays', () => {
    const g = field([C.p1000, { card: C.p1000, don: 1 }]);
    const first = inst(g, 'p1', 'characters', C.p1000, 0);
    const second = inst(g, 'p1', 'characters', C.p1000, 1);
    activate(g, inst(g, 'p1', 'stage', ME));
    expect(choiceCards(g)).toEqual([C.p1000, C.p1000]);
    choose(g, [first]);
    expect(g.zone('p1', 'characters').map((c) => c.instance)).toEqual([second]);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('a rested Stage cannot rest again: not activatable', () => {
    const g = field([C.p1000], true);
    expect(canActivate(g, inst(g, 'p1', 'stage', ME))).toBe(false);
  });

  it('after use the Stage is rested: no second activation this turn', () => {
    const g = field([C.p1000, C.p1000]);
    const sterry = inst(g, 'p1', 'characters', C.p1000);
    activate(g, inst(g, 'p1', 'stage', ME));
    chooseIfAsked(g, [sterry]);
    expect(canActivate(g, inst(g, 'p1', 'stage', ME))).toBe(false);
  });

  it('the Stage becomes active again on my next turn and can be used again', () => {
    const g = field([C.p1000, C.p1000]);
    const sterry = inst(g, 'p1', 'characters', C.p1000);
    activate(g, inst(g, 'p1', 'stage', ME));
    chooseIfAsked(g, [sterry]);
    endTurn(g);
    endTurn(g);
    expect(canActivate(g, inst(g, 'p1', 'stage', ME))).toBe(true);
  });
});
