/**
 * P-056 Roronoa Zoro (Blue Character, cost 4, 6000, no Counter).
 * Card text: "[On Play] (2) (You may rest the specified number of DON!! cards in your cost area.):
 * Return up to 1 Character with a cost of 5 or less to the owner's hand."
 */
import { describe, expect, it } from 'vitest';
import {
  acceptIfOptional,
  C,
  choiceCards,
  choose,
  chooseNone,
  declineIfOptional,
  don,
  inst,
  kind,
  LD,
  myTurn,
  payDon,
  playFromHand,
  side,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-056';

/** Zoro costs 4; `spare` active DON!! remain afterwards to pay the (2). */
function play(spare: number, oppChars: string[], myChars: string[] = []) {
  const g = myTurn(
    side(LD.luffy, C.gordon, {
      hand: [ME],
      characters: myChars,
      costArea: { active: 4 + spare, rested: 0 },
    }),
    side(LD.kaido, C.mohji, { characters: oppChars }),
  );
  playFromHand(g, ME);
  return g;
}
type G = ReturnType<typeof play>;
const oppChars = (g: G) =>
  g
    .zone('p2', 'characters')
    .map((c) => c.card)
    .sort();

/** Take the "rest 2 DON!!" cost, then return the answer to the target choice to the test. */
function payCost(g: G) {
  acceptIfOptional(g);
  payDon(g, 2, 'costActive');
}

describe('P-056 Roronoa Zoro [On Play] (2): return up to 1 Character with cost 5 or less', () => {
  it("rests 2 DON!! and returns an opposing cost 5 Character to its owner's hand", () => {
    const g = play(3, [C.c5]);
    payCost(g);
    expect(don(g, 'p1').rested).toBe(6);
    choose(g, [inst(g, 'p2', 'characters', C.c5)]);
    expect(oppChars(g)).toEqual([]);
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([C.c5]);
  });

  it('cost 6 is not a target (5 or less); Zoro himself (cost 4) is', () => {
    const g = play(2, [C.c5, C.c6]);
    payCost(g);
    expect(choiceCards(g)).toEqual([C.c5, ME].sort()); // Zoro himself (cost 4) is a Character too
  });

  it('offers cost 1 to 5 Characters (and Zoro himself, cost 4)', () => {
    const g = play(2, [C.sunny, C.c2, C.c3, C.c4, C.c5]);
    payCost(g);
    expect(choiceCards(g)).toEqual([C.sunny, C.c2, C.c3, C.c4, C.c5, ME].sort());
  });

  it('"1 Character": my own Characters are legal targets too (and Zoro himself, cost 4)', () => {
    const g = play(2, [C.c2], [C.c3]);
    payCost(g);
    const offered = choiceCards(g);
    expect(offered).toContain(C.c2);
    expect(offered).toContain(C.c3);
  });

  it('returning my own Character puts it in my hand', () => {
    const g = play(2, [], [C.c3]);
    payCost(g);
    choose(g, [inst(g, 'p1', 'characters', C.c3)]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.c3]);
  });

  it('"up to 1": choosing nothing returns nothing (the 2 DON!! are already rested)', () => {
    const g = play(2, [C.c4]);
    payCost(g);
    chooseNone(g);
    expect(oppChars(g)).toEqual([C.c4]);
    expect(don(g, 'p1').rested).toBe(6);
  });

  it('only 1 Character is returned', () => {
    const g = play(2, [C.c4, C.c5]);
    payCost(g);
    choose(g, [inst(g, 'p2', 'characters', C.c4)]);
    expect(oppChars(g)).toEqual([C.c5]);
  });

  it('declining the cost (if asked) rests no DON!! and returns nothing', () => {
    const g = play(2, [C.c4]);
    declineIfOptional(g);
    expect(don(g, 'p1').rested).toBe(4);
    expect(oppChars(g)).toEqual([C.c4]);
  });

  it('with only 1 active DON!! left the (2) cannot be paid: nothing returned', () => {
    const g = play(1, [C.c4]);
    if (kind(g) === 'optional') {
      // The engine may ask first with "use" unavailable; answering no is the only legal answer.
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      declineIfOptional(g);
    }
    expect(oppChars(g)).toEqual([C.c4]);
    expect(don(g, 'p1').rested).toBe(4);
  });
});
