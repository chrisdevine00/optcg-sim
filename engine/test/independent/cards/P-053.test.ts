/**
 * P-053 Nami (Blue Character, cost 1, 1000, Counter +2000).
 * Card text: "[On Play] If you have 3 or less cards in your hand, return up to 1 of your opponent's
 * Characters with a cost of 3 or less to the owner's hand."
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
  times,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-053';

/** Hand: Nami plus `others` cards (the count after playing Nami is `others`). */
function play(others: number, oppChars: string[], myChars: string[] = []) {
  const g = myTurn(
    side(LD.luffy, C.gordon, {
      hand: [ME, ...times(others, C.c2)],
      characters: myChars,
      costArea: { active: 5, rested: 0 },
    }),
    side(LD.kaido, C.mohji, { characters: oppChars }),
  );
  playFromHand(g, ME);
  return g;
}
type G = ReturnType<typeof play>;
const opp = (g: G, z: 'characters' | 'hand') =>
  g
    .zone('p2', z)
    .map((c) => c.card)
    .sort();

describe('P-053 Nami [On Play]: with 3 or less cards in hand, return a cost 3 or less opposing Character', () => {
  it("with 0 other cards in hand: returns the chosen Character to its owner's hand", () => {
    const g = play(0, [C.c3]);
    choose(g, [inst(g, 'p2', 'characters', C.c3)]);
    expect(opp(g, 'characters')).toEqual([]);
    expect(opp(g, 'hand')).toEqual([C.c3]);
  });

  it('boundary: 3 cards in hand after Nami left the hand still works', () => {
    const g = play(3, [C.c3]);
    expect(kind(g)).toBe('choose');
    choose(g, [inst(g, 'p2', 'characters', C.c3)]);
    expect(opp(g, 'hand')).toEqual([C.c3]);
  });

  it('4 cards in hand: the condition fails and nothing is asked or returned', () => {
    const g = play(4, [C.c3]);
    expect(kind(g)).toBe('main');
    expect(opp(g, 'characters')).toEqual([C.c3]);
  });

  it('cost 4 is not a target (3 or less)', () => {
    const g = play(0, [C.c3, C.c4]);
    expect(choiceCards(g)).toEqual([C.c3]);
  });

  it('offers cost 1, 2 and 3 Characters', () => {
    const g = play(1, [C.sunny, C.c2, C.c3]);
    expect(choiceCards(g)).toEqual([C.sunny, C.c2, C.c3].sort());
  });

  it("only the opponent's Characters: my own cost 3 Character is not offered", () => {
    const g = play(0, [C.c2], [C.c3]);
    expect(choiceCards(g)).toEqual([C.c2]);
  });

  it('"up to 1": may return nothing', () => {
    const g = play(0, [C.c3, C.c2]);
    chooseNone(g);
    expect(opp(g, 'characters')).toEqual([C.c2, C.c3].sort());
  });

  it('returns only one Character', () => {
    const g = play(0, [C.c3, C.c2]);
    choose(g, [inst(g, 'p2', 'characters', C.c3)]);
    expect(opp(g, 'characters')).toEqual([C.c2]);
  });

  it('no qualifying Character (cost 4+ only): no choice is asked', () => {
    const g = play(0, [C.c4, C.c5]);
    expect(kind(g)).toBe('main');
  });
});
