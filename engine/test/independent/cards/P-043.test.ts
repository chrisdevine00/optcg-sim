/**
 * P-043 Monkey.D.Luffy (Blue Character, cost 7, 7000, Counter +1000).
 * Card text: "[On Play] Return up to 1 Character with a cost of 3 or less to the owner's hand."
 */
import { describe, expect, it } from 'vitest';
import {
  C,
  choiceCards,
  choose,
  chooseNone,
  inst,
  kind,
  LD,
  myTurn,
  playFromHand,
  side,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-043';

function play(myChars: string[], oppChars: string[]) {
  const g = myTurn(
    side(LD.luffy, C.gordon, {
      hand: [ME],
      characters: myChars,
      costArea: { active: 10, rested: 0 },
    }),
    side(LD.kaido, C.mohji, { characters: oppChars }),
  );
  playFromHand(g, ME);
  return g;
}
const names = (g: ReturnType<typeof play>, p: 'p1' | 'p2', z: 'characters' | 'hand') =>
  g
    .zone(p, z)
    .map((c) => c.card)
    .sort();

describe('P-043 Monkey.D.Luffy [On Play]: return up to 1 Character with cost 3 or less', () => {
  it("returns an opponent's cost 3 Character to the opponent's hand (the owner's)", () => {
    const g = play([], [C.c3]);
    choose(g, [inst(g, 'p2', 'characters', C.c3)]);
    expect(names(g, 'p2', 'characters')).toEqual([]);
    expect(names(g, 'p2', 'hand')).toEqual([C.c3]);
    expect(names(g, 'p1', 'hand')).toEqual([]);
  });

  it('cost 4 is not a legal target (boundary: 3 or less)', () => {
    const g = play([], [C.c3, C.c4]);
    expect(choiceCards(g)).toEqual([C.c3]);
  });

  it('cost 1, 2 and 3 are all targets', () => {
    const g = play([], [C.sunny, C.c2, C.c3]);
    expect(choiceCards(g)).toEqual([C.sunny, C.c2, C.c3].sort());
  });

  it('"1 Character" is not limited to the opponent: my own cost 3 Character is also offered', () => {
    const g = play([C.c3], [C.c2]);
    expect(choiceCards(g)).toEqual([C.c2, C.c3].sort());
  });

  it('returning my own Character puts it in my hand', () => {
    const g = play([C.c3], []);
    choose(g, [inst(g, 'p1', 'characters', C.c3)]);
    expect(names(g, 'p1', 'hand')).toEqual([C.c3]);
    expect(names(g, 'p1', 'characters')).toEqual([ME]);
  });

  it('this Luffy (cost 7) is never a target of his own effect', () => {
    const g = play([], [C.c2]);
    expect(choiceCards(g)).not.toContain(ME);
  });

  it('"up to 1": choosing nothing returns nothing', () => {
    const g = play([C.c3], [C.c2]);
    chooseNone(g);
    expect(names(g, 'p2', 'characters')).toEqual([C.c2]);
    expect(names(g, 'p1', 'characters').sort()).toEqual([C.c3, ME].sort());
  });

  it('returns only one Character even when several qualify', () => {
    const g = play([], [C.c2, C.c3]);
    choose(g, [inst(g, 'p2', 'characters', C.c2)]);
    expect(names(g, 'p2', 'characters')).toEqual([C.c3]);
  });

  it('no Character with cost 3 or less anywhere: no choice is asked', () => {
    const g = play([], [C.c4, C.c5]);
    expect(kind(g)).toBe('main');
    expect(names(g, 'p2', 'characters')).toEqual([C.c4, C.c5].sort());
  });
});
