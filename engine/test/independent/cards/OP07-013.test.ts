/**
 * OP07-013 Masked Deuce (Character, Red, cost 1, 2000, Counter +1000, type Spade Pirates).
 *
 * Card text (cards/data):
 *   "[On Play] If your Leader is [Portgas.D.Ace], look at 5 cards from the top of your deck; reveal
 *    up to 1 [Portgas.D.Ace] or red Event and add it to your hand. Then, place the rest at the
 *    bottom of your deck in any order."
 *
 * Rules relied on: "your Leader is [X]" is a name check (CR 2-4-1); a failed "if" does nothing
 * (CR 8-3-3); "up to" may be none in a secret area (CR 8-4-4-2); the owner orders the rest (CR 3-1-7).
 */
import { describe, expect, it } from 'vitest';
import { fill } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  deckOf,
  game,
  LD,
  offeredCard,
  playCard,
  RED,
  SC,
  settleYes,
  sortedIds,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-013';
const ACE_RED = 'OP02-013'; // Portgas.D.Ace, Red Character
const ACE_BLUE = 'OP08-052'; // Portgas.D.Ace, Blue Character
const RED_EVENT = 'OP07-016'; // Galaxy Wink, Red Event
const GREEN_EVENT = 'OP07-036'; // Green Event
const TOP5 = [ACE_RED, ACE_BLUE, RED_EVENT, GREEN_EVENT, SC.c1p3];

function setup(leader: string, top: string[] = TOP5) {
  return game(
    { hand: [ME], costArea: { active: 1, rested: 0 }, deck: [...top, ...fill(RED, 10)] },
    {},
    leader,
  );
}

describe('OP07-013 Masked Deuce: [On Play] with an Ace Leader, look at 5 for [Portgas.D.Ace] or a red Event', () => {
  it('happy path: add the red Event; the other four go to the bottom', () => {
    const g = setup(LD.ace);
    playCard(g, ME);
    choose(g, [offeredCard(g, RED_EVENT)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([RED_EVENT]);
    const deck = deckOf(g);
    expect(deck).toHaveLength(14);
    expect(deck[0]).toBe(RED);
    expect(deck.slice(-4).sort()).toEqual([ACE_RED, ACE_BLUE, GREEN_EVENT, SC.c1p3].sort());
  });

  it('candidates: every card named [Portgas.D.Ace] (any colour) and red Events; not a green Event or other red cards', () => {
    const g = setup(LD.ace);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([ACE_RED, ACE_BLUE, RED_EVENT].sort());
  });

  it('a [Portgas.D.Ace] Character can be added', () => {
    const g = setup(LD.ace);
    playCard(g, ME);
    choose(g, [offeredCard(g, ACE_BLUE)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([ACE_BLUE]);
  });

  it('"up to 1": adding none sends all 5 to the bottom', () => {
    const g = setup(LD.ace);
    playCard(g, ME);
    chooseNone(g);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    const deck = deckOf(g);
    expect(deck[0]).toBe(RED);
    expect(deck.slice(-5).sort()).toEqual([...TOP5].sort());
  });

  it('only 1 card is added even when 3 qualify', () => {
    const g = setup(LD.ace);
    playCard(g, ME);
    choose(g, [offeredCard(g, ACE_RED)]);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('another Leader named [Portgas.D.Ace] (ST13-002) also meets the condition', () => {
    const g = setup('ST13-002');
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([ACE_RED, ACE_BLUE, RED_EVENT].sort());
  });

  it('CR 8-3-3: with a Leader that is not [Portgas.D.Ace] nothing is looked at; the deck is unchanged', () => {
    const g = setup(LD.luffy);
    playCard(g, ME);
    settleYes(g, 'p1');
    expect(deckOf(g).slice(0, 5)).toEqual(TOP5);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });

  it('a [Portgas.D.Ace] Character in play does not stand in for the Leader condition', () => {
    const g = game(
      {
        hand: [ME],
        costArea: { active: 1, rested: 0 },
        characters: [ACE_RED],
        deck: [...TOP5, ...fill(RED, 10)],
      },
      {},
      LD.luffy,
    );
    playCard(g, ME);
    settleYes(g, 'p1');
    expect(deckOf(g).slice(0, 5)).toEqual(TOP5);
  });

  it('no [Portgas.D.Ace] or red Event in the top 5: nothing to add, all 5 to the bottom', () => {
    const top = [GREEN_EVENT, SC.c1p3, SC.c2p4, SC.c3p5, SC.c4p6];
    const g = setup(LD.ace, top);
    playCard(g, ME);
    chooseNone(g);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(deckOf(g).slice(-5).sort()).toEqual([...top].sort());
  });
});
