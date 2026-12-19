/**
 * OP02-121 Kuzan (Character, cost 10, 10000, {Former Navy}, <Special>).
 * "[Your Turn] Give all of your opponent's Characters -5 cost. [On Play] K.O. up to 1 of your
 *  opponent's Characters with a cost of 0."
 * Official Q&A: the -5 applies only to Characters on the field, not to cards in the opponent's hand or
 * trash; a Character reduced to 0 by this can be chosen by the [On Play].
 * Scenery: vanilla Characters OP02-060 (V.c1, cost 1), OP01-012 (V.c2, cost 2), OP01-023 (V.c3, cost 3),
 * OP02-006 (V.c5, cost 5), OP02-020 (V.c7, cost 7), OP12-005 (V.c8, cost 8).
 */
import { describe, expect, it } from 'vitest';
import {
  C,
  chars,
  choose,
  chooseNone,
  cost,
  donOf,
  endTurn,
  mine,
  offeredCards,
  play,
  playAndChoose,
  trash,
  V,
} from './helpers-op02-ind-g5.ts';

const K = C.kuzan;

describe('OP02-121 Kuzan: [Your Turn] all opposing Characters -5 cost; [On Play] K.O. a cost 0 Character', () => {
  it('[Your Turn] a cost 7 Character is cost 2, a cost 5 Character cost 0, a cost 1 Character cost 0', () => {
    const g = mine({ characters: [K] }, { characters: [V.c7, V.c5, V.c1] });
    expect(cost(g, g.find('p2', 'characters', V.c7))).toBe(2);
    expect(cost(g, g.find('p2', 'characters', V.c5))).toBe(0);
    expect(cost(g, g.find('p2', 'characters', V.c1))).toBe(0);
  });

  it('it does not affect your own Characters', () => {
    const g = mine({ characters: [K, V.c5] });
    expect(cost(g, g.find('p1', 'characters', V.c5))).toBe(5);
  });

  it("it applies only on your turn: on the opponent's turn the costs are printed again", () => {
    const g = mine({ characters: [K] }, { characters: [V.c7] });
    expect(cost(g, g.find('p2', 'characters', V.c7))).toBe(2);
    endTurn(g);
    expect(cost(g, g.find('p2', 'characters', V.c7))).toBe(7);
    endTurn(g);
    expect(cost(g, g.find('p2', 'characters', V.c7))).toBe(2);
  });

  it("the opponent's Characters are not reduced while Kuzan is not on the field", () => {
    const g = mine({}, { characters: [V.c7] });
    expect(cost(g, g.find('p2', 'characters', V.c7))).toBe(7);
  });

  it("Q&A: Character cards in the opponent's hand and trash keep their printed cost", () => {
    const g = mine({ characters: [K] }, { hand: [V.c5], trash: [V.c7] });
    expect(cost(g, g.find('p2', 'hand', V.c5))).toBe(5);
    expect(cost(g, g.find('p2', 'trash', V.c7))).toBe(7);
  });

  it('[On Play] K.O. up to 1 opposing Character with cost 0: a cost 5 Character reduced to 0 is K.O.d (Q&A)', () => {
    const g = mine({ hand: [K] }, { characters: [V.c5, V.c8] });
    playAndChoose(g, g.find('p1', 'hand', K), [g.find('p2', 'characters', V.c5)]);
    expect(chars(g, 'p2')).toEqual([V.c8]);
    expect(trash(g, 'p2')).toEqual([V.c5]);
  });

  it('[On Play] a cost 8 Character (cost 3 under Kuzan) is not a legal target', () => {
    const g = mine({ hand: [K] }, { characters: [V.c5, V.c8] });
    play(g, g.find('p1', 'hand', K));
    expect(offeredCards(g)).toEqual([V.c5]);
  });

  it('[On Play] "up to 1": choosing nobody K.O.s nothing', () => {
    const g = mine({ hand: [K] }, { characters: [V.c5] });
    play(g, g.find('p1', 'hand', K));
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([V.c5]);
  });

  it('[On Play] only 1 of 2 cost 0 Characters is K.O.d', () => {
    const g = mine({ hand: [K] }, { characters: [V.c1, V.c2] });
    play(g, g.find('p1', 'hand', K));
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });

  it('[On Play] your own Characters are never offered', () => {
    const g = mine({ hand: [K], characters: [V.c1] }, { characters: [V.c1] });
    play(g, g.find('p1', 'hand', K));
    expect(offeredCards(g)).toEqual([V.c1]);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p1').sort()).toEqual([V.c1, K].sort());
  });

  it('playing Kuzan costs all 10 DON!!', () => {
    const g = mine({ hand: [K] }, { characters: [V.c5] });
    playAndChoose(g, g.find('p1', 'hand', K), []);
    expect(donOf(g, 'p1').rested).toBe(10);
    expect(donOf(g, 'p1').active).toBe(0);
  });
});
