/**
 * OP08-047 Jozu (Character, Blue, cost 6, 7000, Counter +1000, type Whitebeard Pirates).
 *
 * Card text (cards/data):
 *   "[On Play] You may return 1 of your Characters other than this Character to the owner's hand:
 *    Return up to 1 Character with a cost of 6 or less to the owner's hand."
 *
 * Rules: the return is a cost, paid first (CR 8-1-3); "other than this Character" excludes Jozu from
 * the cost only. The effect says "1 Character", not "of your opponent's", so it may take any
 * Character on the field, including Jozu itself (cost 6). A card returns to its owner's hand.
 * "6 or less" is inclusive; "up to 1" (CR 8-4-4-1).
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind, offered, skipUnusable } from './kit.ts';
import { board, hand, myTurn, RED, SC, side } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const JOZU = 'OP08-047';
const BLUE = 'OP02-060';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.crocodile, BLUE, {
      hand: [JOZU],
      // my Characters: Marco cost 3, LittleOars Jr. cost 7
      characters: [SC.marco, SC.littleOars],
      costArea: { active: 6, rested: 0 },
      ...p1,
    }),
    // opposing: Thatch cost 6, Shiki cost 8, Sai cost 2
    side(SC.luffy, RED, { characters: [SC.thatch, SC.shiki8, SC.sai], ...p2 }),
  );
}

/** Play Jozu and pay the cost with `payWith` (say yes, pick the card). */
function cast(g: TestGame, payWith: string): void {
  play(g, g.find('p1', 'hand', JOZU));
  act(g, { type: 'optional', accept: true });
  choose(g, [g.find('p1', 'characters', payWith)]);
}

describe('OP08-047 Jozu: [On Play] return 1 of my other Characters: return up to 1 Character cost 6 or less', () => {
  it('happy path: my Marco goes to my hand, the opposing Thatch goes to the opponent’s hand', () => {
    const g = game();
    cast(g, SC.marco);
    choose(g, [g.find('p2', 'characters', SC.thatch)]);
    expect(hand(g, 'p1')).toEqual([SC.marco]);
    expect(hand(g, 'p2')).toEqual([SC.thatch]);
    expect(board(g, 'p2')).not.toContain(SC.thatch);
    expect(board(g, 'p1')).toContain(JOZU);
  });

  it('the cost is paid first and cannot be Jozu itself: only my other Characters are offered for it', () => {
    const g = game();
    play(g, g.find('p1', 'hand', JOZU));
    act(g, { type: 'optional', accept: true });
    expect(choiceCards(g)).toEqual([SC.marco, SC.littleOars].sort());
    choose(g, [g.find('p1', 'characters', SC.marco)]);
    chooseNone(g);
  });

  it('"6 or less" is inclusive and applies to both sides: cost 6 is offered, cost 7 and 8 are not', () => {
    const g = game();
    cast(g, SC.littleOars); // cost 7, returned as the cost: allowed
    expect(choiceCards(g)).toEqual([JOZU, SC.marco, SC.thatch, SC.sai].sort());
    chooseNone(g);
  });

  it('Jozu (cost 6) is itself a legal target of the return', () => {
    const g = game();
    cast(g, SC.marco);
    choose(g, [g.find('p1', 'characters', JOZU)]);
    expect(board(g, 'p1')).not.toContain(JOZU);
    expect(hand(g, 'p1')).toEqual([JOZU, SC.marco].sort());
  });

  it('my own Character can be the target, going to my hand', () => {
    const g = game({ characters: [SC.marco, SC.sai, SC.littleOars] });
    cast(g, SC.littleOars);
    choose(g, [g.find('p1', 'characters', SC.sai)]);
    expect(hand(g, 'p1')).toEqual([SC.littleOars, SC.sai].sort());
  });

  it('"up to 1": choosing none returns nothing more, but the cost was paid', () => {
    const g = game();
    cast(g, SC.marco);
    chooseNone(g);
    expect(hand(g, 'p1')).toEqual([SC.marco]);
    expect(board(g, 'p2')).toHaveLength(3);
  });

  it('"You may": declining the cost returns nothing', () => {
    const g = game();
    play(g, g.find('p1', 'hand', JOZU));
    act(g, { type: 'optional', accept: false });
    expect(hand(g, 'p1')).toEqual([]);
    expect(board(g, 'p1')).toEqual([SC.marco, SC.littleOars, JOZU]);
    expect(board(g, 'p2')).toHaveLength(3);
    expect(kind(g)).toBe('main');
  });

  it('with no other Character of mine the cost cannot be paid, so nothing is returned', () => {
    const g = game({ characters: [] });
    play(g, g.find('p1', 'hand', JOZU));
    skipUnusable(g, 'p1');
    expect(offered(g, 'p1')).toBe(false);
    expect(board(g, 'p2')).toHaveLength(3);
    expect(board(g, 'p1')).toEqual([JOZU]);
  });

  it('only one Character is returned by the effect even when several qualify', () => {
    const g = game();
    cast(g, SC.marco);
    choose(g, [g.find('p2', 'characters', SC.sai)]);
    expect(hand(g, 'p2')).toEqual([SC.sai]);
    expect(board(g, 'p2')).toContain(SC.thatch);
  });
});
