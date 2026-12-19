/**
 * OP03-049 Patty (Blue Character, cost 3, 5000, no Counter, {East Blue}).
 * "[On Play] If you have 20 or less cards in your deck, return up to 1 Character with a cost of 3 or
 * less to the owner's hand."
 */
import { describe, expect, it } from 'vitest';
import {
  canFinish,
  charIds,
  choiceCards,
  choose,
  chooseNone,
  fillN,
  handIds,
  kind,
  LD,
  mine,
  playCard,
  SC,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-049';
const game = (deck: number, mineChars: string[] = [], oppChars: string[] = [SC.c3]) =>
  mine(
    { hand: [ME], deck: fillN(SC.blueFill, deck), characters: mineChars },
    { characters: oppChars },
    LD.blue,
    SC.blueFill,
  );

describe('OP03-049 Patty', () => {
  it("20 cards in the deck (the limit): returns the opponent's cost 3 Character to their hand", () => {
    const g = game(20);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(charIds(g, 'p2')).toEqual([]);
    expect(handIds(g, 'p2')).toEqual([SC.c3]);
    expect(charIds(g)).toEqual([ME]);
  });

  it('21 cards in the deck: the condition fails, nothing is returned', () => {
    const g = game(21);
    playCard(g, ME);
    expect(kind(g)).not.toBe('choose');
    expect(charIds(g, 'p2')).toEqual([SC.c3]);
    expect(handIds(g, 'p2')).toEqual([]);
  });

  it('cost limit: a cost 4 Character is not offered, a cost 3 and a cost 1 are (Patty herself, cost 3, too)', () => {
    const g = game(15, [], [SC.c4, SC.c3, SC.c1]);
    playCard(g, ME);
    expect(choiceCards(g).sort()).toEqual([SC.c1, SC.c3, ME].sort());
  });

  it('a cost 4 Character on the field is never offered (only Patty, cost 3, is)', () => {
    const g = game(15, [], [SC.c4]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([ME]);
    chooseNone(g);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
  });

  it('"up to 1": the player may return nothing', () => {
    const g = game(15);
    playCard(g, ME);
    expect(canFinish(g)).toBe(true);
    chooseNone(g);
    expect(charIds(g, 'p2')).toEqual([SC.c3]);
  });

  it('"up to 1": two eligible targets, only one is returned', () => {
    const g = game(15, [], [SC.c3, SC.c2]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(charIds(g, 'p2')).toEqual([SC.c2]);
    expect(handIds(g, 'p2')).toEqual([SC.c3]);
  });

  it('"a Character", not only the opponent\'s: my own cost 1 Character can be returned', () => {
    const g = game(15, [SC.c1], []);
    playCard(g, ME);
    expect(choiceCards(g).sort()).toEqual([SC.c1, ME].sort());
    choose(g, [g.find('p1', 'characters', SC.c1)]);
    expect(handIds(g)).toEqual([SC.c1]);
    expect(charIds(g)).toEqual([ME]);
  });

  it("the returned card goes to its owner's hand (an opponent card to the opponent, mine to me)", () => {
    const g = game(15, [SC.c2], [SC.c3]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'characters', SC.c2)]);
    expect(handIds(g)).toEqual([SC.c2]);
    expect(handIds(g, 'p2')).toEqual([]);
  });

  it('the text has no "other than": Patty (cost 3) may return herself to my hand', () => {
    const g = game(15, [], []);
    playCard(g, ME);
    choose(g, [g.find('p1', 'characters', ME)]);
    expect(charIds(g)).toEqual([]);
    expect(handIds(g)).toEqual([ME]);
  });
});
