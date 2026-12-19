/**
 * OP03-053 Yosaku & Johnny (Blue Character, cost 1, 3000, no Counter, {East Blue}).
 * "[DON!! x1] If you have 20 or less cards in your deck, this Character gains +2000 power."
 * (A DON!! card given to a Character is +1000 power during its owner's turn, CR 6-5-5-2.)
 */
import { describe, expect, it } from 'vitest';
import { fillN, LD, mine, SC, theirs } from './helpers-op03-ind-g3.ts';

const ME = 'OP03-053';
const deckOf = (n: number) => fillN(SC.blueFill, n);
/** p2's turn: the given DON!! adds nothing, so power shows the effect only. */
const defend = (deck: number, don: number) =>
  theirs({ characters: [{ card: ME, don }], deck: deckOf(deck) }, {}, LD.blue, SC.blueFill);
/** p1's own turn: each given DON!! is +1000. */
const own = (deck: number, don: number) =>
  mine(
    { characters: [{ card: ME, don }], deck: deckOf(deck), costArea: { active: 9, rested: 0 } },
    {},
    LD.blue,
    SC.blueFill,
  );

describe('OP03-053 Yosaku & Johnny', () => {
  it('1 DON!! given and 20 cards in the deck (the limit): 3000 + 2000 = 5000', () => {
    const g = defend(20, 1);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(5000);
  });

  it('1 DON!! given and 15 cards in the deck: +2000', () => {
    const g = defend(15, 1);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(5000);
  });

  it('1 DON!! given and 21 cards in the deck: no bonus, 3000', () => {
    const g = defend(21, 1);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(3000);
  });

  it('no DON!! given: [DON!! x1] is not met, 3000 even with a small deck', () => {
    const g = defend(15, 0);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(3000);
  });

  it('an empty deck still counts as "20 or less"', () => {
    const g = defend(0, 1);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(5000);
  });

  it('on my own turn: 3000 + 1000 (the DON!!) + 2000 = 6000', () => {
    const g = own(15, 1);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(6000);
  });

  it('on my own turn with 21 cards in the deck: 3000 + 1000 = 4000', () => {
    const g = own(21, 1);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(4000);
  });

  it('2 DON!! given: the +2000 applies once, not per DON!! (opponent turn 5000)', () => {
    const g = defend(15, 2);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(5000);
  });

  it("the opponent's deck size does not matter, only mine", () => {
    const g = theirs(
      { characters: [{ card: ME, don: 1 }], deck: deckOf(21) },
      { deck: deckOf(5) },
      LD.blue,
      SC.blueFill,
    );
    expect(g.power(g.find('p1', 'characters', ME))).toBe(3000);
  });
});
