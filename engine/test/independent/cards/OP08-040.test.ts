/**
 * OP08-040 Atmos (Character, Blue, cost 4, 5000, Counter +1000, type Whitebeard Pirates).
 *
 * Card text (cards/data):
 *   "[On Play] You may reveal 2 cards with a type including "Whitebeard Pirates" from your hand: If
 *    your Leader's type includes "Whitebeard Pirates", return up to 1 of your opponent's Characters
 *    with a cost of 4 or less to the owner's hand."
 *
 * Rules: revealing is a cost paid first (CR 8-1-3); revealed cards stay in hand; "a type including
 * X" matches any type containing the text, e.g. "Former Whitebeard Pirates" and "Whitebeard Pirates
 * Allies" (CR 2-1-4?); the Leader condition is checked on resolution; "up to 1" (CR 8-4-4-1); "4 or
 * less" is inclusive. QA-OP08 Q8.
 * Scenery: OP02-006 Kingdew and OP02-007 Thatch (type Whitebeard Pirates), OP01-023 Marco (Former
 * Whitebeard Pirates), OP02-020 LittleOars Jr. (Whitebeard Pirates Allies), OP01-012 Sai (no).
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  kind,
  offered,
  payWith,
  reachablePickSets,
  skipUnusable,
} from './kit.ts';
import { board, hand, myTurn, RED, SC, side } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const ATMOS = 'OP08-040';
const BLUE = 'OP02-060';

function game(
  p1: Partial<PlayerSpec> = {},
  leader: string = SC.newgateLeader,
  p2: Partial<PlayerSpec> = {},
) {
  return myTurn(
    side(leader, BLUE, {
      hand: [ATMOS, SC.kingdew, SC.thatch, SC.sai, SC.marco, SC.littleOars],
      costArea: { active: 4, rested: 0 },
      ...p1,
    }),
    // opposing costs: Sai 2, Marco 3, Hajrudin 4, Kingdew 5
    side(SC.luffy, RED, { characters: [SC.sai, SC.marco, SC.hajrudin, SC.kingdew], ...p2 }),
  );
}

function cast(g: TestGame, reveal: string[]): void {
  play(g, g.find('p1', 'hand', ATMOS));
  act(g, { type: 'optional', accept: true });
  payWith(
    g,
    reveal.map((c) => g.find('p1', 'hand', c)),
  );
}

describe('OP08-040 Atmos: [On Play] reveal 2 Whitebeard Pirates cards: if my Leader is Whitebeard Pirates, return a cost 4 or less Character', () => {
  it('happy path: reveals Kingdew and Thatch, then an opposing cost 4 Character returns to its owner’s hand', () => {
    const g = game();
    cast(g, [SC.kingdew, SC.thatch]);
    choose(g, [g.find('p2', 'characters', SC.hajrudin)]);
    expect(hand(g, 'p2')).toEqual([SC.hajrudin]);
    expect(board(g, 'p2')).not.toContain(SC.hajrudin);
  });

  it('revealing leaves the revealed cards in my hand', () => {
    const g = game();
    const before = hand(g, 'p1').filter((c) => c !== ATMOS);
    cast(g, [SC.kingdew, SC.thatch]);
    chooseNone(g);
    expect(hand(g, 'p1')).toEqual(before);
  });

  it('"4 or less" is inclusive: costs 2, 3 and 4 are offered, cost 5 is not', () => {
    const g = game();
    cast(g, [SC.kingdew, SC.thatch]);
    expect(choiceCards(g)).toEqual([SC.sai, SC.marco, SC.hajrudin].sort());
    chooseNone(g);
  });

  it('"a type including": "Former Whitebeard Pirates" and "Whitebeard Pirates Allies" cards are valid reveals; Sai is not', () => {
    const g = game({ hand: [ATMOS, SC.marco, SC.littleOars, SC.sai] });
    play(g, g.find('p1', 'hand', ATMOS));
    act(g, { type: 'optional', accept: true });
    // picks of an unordered set are offered in canonical order, so read the reachable sets
    const pairs = [...reachablePickSets(g)].filter((k) => k.split('+').length === 2);
    expect(pairs).toEqual([[SC.marco, SC.littleOars].sort().join('+')]);
  });

  it('Q8: with only 1 qualifying card in hand the cost cannot be paid and nothing returns', () => {
    const g = game({ hand: [ATMOS, SC.kingdew, SC.sai] });
    play(g, g.find('p1', 'hand', ATMOS));
    skipUnusable(g, 'p1');
    expect(offered(g, 'p1')).toBe(false);
    expect(board(g, 'p2')).toHaveLength(4);
  });

  it('the Leader condition: with a Leader whose type does not include Whitebeard Pirates nothing returns', () => {
    const g = game({}, SC.crocodile);
    cast(g, [SC.kingdew, SC.thatch]);
    if (kind(g) === 'choose' && choiceCards(g).length)
      choose(g, [g.find('p2', 'characters', SC.sai)]);
    expect(board(g, 'p2')).toHaveLength(4);
  });

  it('"up to 1": choosing none returns nothing (the reveal was still paid)', () => {
    const g = game();
    cast(g, [SC.kingdew, SC.thatch]);
    chooseNone(g);
    expect(board(g, 'p2')).toHaveLength(4);
  });

  it('"You may": declining the reveal returns nothing', () => {
    const g = game();
    play(g, g.find('p1', 'hand', ATMOS));
    act(g, { type: 'optional', accept: false });
    expect(board(g, 'p2')).toHaveLength(4);
    expect(kind(g)).toBe('main');
  });

  it('only one Character is returned even when several qualify; my own Characters are never offered', () => {
    const g = game({ characters: [SC.sai] });
    cast(g, [SC.kingdew, SC.thatch]);
    expect(choiceCards(g)).toHaveLength(3);
    choose(g, [g.find('p2', 'characters', SC.sai)]);
    expect(board(g, 'p2')).toHaveLength(3);
    expect(board(g, 'p1')).toContain(SC.sai);
  });
});
