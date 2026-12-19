/**
 * EB01-026 Prince Bellett (Character, Blue, cost 2, 2000, Counter +2000, {Impel Down}).
 *
 * Card text (cards/data):
 *   "[DON!! x1] [When Attacking] If you have 1 or less cards in your hand, return up to 1
 *    Character with a cost of 3 or less to the owner's hand."
 *
 * The target is any Character (mine or the opponent's) with cost 3 or less; it goes to ITS
 * OWNER's hand. Bellett herself (cost 2) is a legal target.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  C,
  choiceCards,
  choose,
  chooseNone,
  endBattle,
  inst,
  kind,
  LD,
  myTurn,
  side,
  times,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-026';

function field(handSize: number, don = 1, mine: string[] = [], opp: string[] = [C.c3, C.c4]) {
  return myTurn(
    side(LD.croc, C.gordon, {
      characters: [{ card: ME, don }, ...mine],
      hand: times(handSize, C.gordon),
    }),
    side(LD.kaido, C.mohji, {
      characters: [{ card: C.c5, rested: true }, ...opp],
    }),
  );
}

const swing = (g: ReturnType<typeof field>) =>
  attack(g, inst(g, 'p1', 'characters', ME), inst(g, 'p2', 'characters', C.c5));

describe('EB01-026 Prince Bellett', () => {
  it("0 cards in hand: returns the opponent's cost-3 Character to THEIR hand", () => {
    const g = field(0);
    swing(g);
    choose(g, [inst(g, 'p2', 'characters', C.c3)]);
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([C.c3]);
    expect(
      g
        .zone('p2', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.c4, C.c5].sort());
  });

  it('1 card in hand: still allowed', () => {
    const g = field(1);
    swing(g);
    expect(kind(g)).toBe('choose');
  });

  it('2 cards in hand: the condition fails, nothing is asked', () => {
    const g = field(2);
    swing(g);
    expect(kind(g)).toBe('block');
    expect(g.zone('p2', 'hand')).toHaveLength(0);
  });

  it('cost 3 or less only: a cost-4 and a cost-5 Character are not offered', () => {
    const g = field(0);
    swing(g);
    expect(choiceCards(g)).toEqual([C.c3, ME].sort());
  });

  it('my own Characters are legal targets too: Bellett herself and my cost-1 Character are offered', () => {
    const g = field(0, 1, [C.mohji]);
    swing(g);
    expect(choiceCards(g)).toEqual([C.c3, C.mohji, ME].sort());
  });

  it('a Character of mine returned goes to MY hand', () => {
    const g = field(0, 1, [C.mohji]);
    swing(g);
    choose(g, [inst(g, 'p1', 'characters', C.mohji)]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.mohji]);
  });

  it('"up to 1": may return nothing', () => {
    const g = field(0);
    swing(g);
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('[DON!! x1]: with no DON!! given, the effect does not fire even with an empty hand', () => {
    const g = field(0, 0);
    swing(g);
    expect(kind(g)).toBe('block');
    expect(g.zone('p2', 'hand')).toHaveLength(0);
  });

  it('the battle then continues for a remaining attacker (returning a bystander)', () => {
    const g = field(0);
    swing(g);
    choose(g, [inst(g, 'p2', 'characters', C.c3)]);
    endBattle(g);
    expect(kind(g)).toBe('main');
  });
});
