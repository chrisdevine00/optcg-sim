/**
 * OP07-025 Coribou (Character, Green, cost 3, 3000, no Counter, Caribou Pirates / Supernovas).
 *
 * Card text (cards/data):
 *   "[On Play] Play up to 1 [Caribou] with a cost of 4 or less from your hand rested."
 *
 * Rules relied on: "[Caribou]" is a name match (CR 2-4-1); "up to 1" may be none; the played card
 * arrives rested and its cost is not paid; only from hand.
 */
import { describe, expect, it } from 'vitest';
import { fill } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  donOf,
  game,
  kind,
  playCard,
  RED,
  settleYes,
  sortedIds,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-025';
const CARIBOU4 = 'OP07-023'; // Caribou, Green, cost 4
const CARIBOU4Y = 'OP10-104'; // Caribou, Yellow, cost 4
const CARIBOU1 = 'OP11-083'; // Caribou, Black, cost 1
const CARIBOU5 = 'OP17-101'; // Caribou, Yellow, cost 5

function setup(hand: string[], deck?: string[]) {
  return game({
    hand: [ME, ...hand],
    costArea: { active: 3, rested: 0 },
    ...(deck ? { deck } : {}),
  });
}

describe('OP07-025 Coribou: [On Play] play up to 1 [Caribou] (cost ≤4) from hand rested', () => {
  it('happy path: [Caribou] (cost 4) enters the field rested, with no DON!! paid for it', () => {
    const g = setup([CARIBOU4]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'hand', CARIBOU4)]);
    settleYes(g, 'p1');
    const c = g.find('p1', 'characters', CARIBOU4);
    expect(g.card(c).rested).toBe(true);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('candidates: every [Caribou] with cost ≤4 (cost 1 and cost 4), not the cost-5 one, not Coribou himself', () => {
    const g = setup([CARIBOU4, CARIBOU1, CARIBOU5, ME]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([CARIBOU4, CARIBOU1].sort());
  });

  it('the cost limit is inclusive: two cost-4 [Caribou] of different colours are both offered', () => {
    const g = setup([CARIBOU4, CARIBOU4Y]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([CARIBOU4, CARIBOU4Y].sort());
  });

  it('"up to 1": may play nothing and the card stays in hand', () => {
    const g = setup([CARIBOU4]);
    playCard(g, ME);
    chooseNone(g);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARIBOU4]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });

  it('only 1 is played even when 2 are in hand', () => {
    const g = setup([CARIBOU4, CARIBOU4Y]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'hand', CARIBOU4Y)]);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'characters')).toHaveLength(2);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARIBOU4]);
  });

  it('only from hand: a [Caribou] on top of the deck is not played', () => {
    const g = setup([], [CARIBOU4, ...fill(RED, 14)]);
    playCard(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(CARIBOU4);
  });

  it('a cost-5 [Caribou] alone in hand is not playable by the effect', () => {
    const g = setup([CARIBOU5]);
    playCard(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARIBOU5]);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('a rested Caribou cannot attack this turn (it arrived rested)', () => {
    const g = setup([CARIBOU4]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'hand', CARIBOU4)]);
    settleYes(g, 'p1');
    const c = g.find('p1', 'characters', CARIBOU4);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === c)).toBe(false);
  });

  it('no [Caribou] in hand: the play completes with nothing to choose', () => {
    const g = setup([]);
    playCard(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
  });
});
