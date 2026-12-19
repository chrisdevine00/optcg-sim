/**
 * OP07-004 Curly.Dadan (Character, Red, cost 2, 3000, Counter +1000, type Mountain Bandits).
 *
 * Card text (cards/data):
 *   "[On Play] You may trash 1 card from your hand: Look at 5 cards from the top of your deck;
 *    reveal up to 1 Character card with 2000 power or less and add it to your hand. Then, place the
 *    rest at the bottom of your deck in any order."
 *
 * Rules relied on: "You may" cost (CR 8-3); "up to" may be none, also in a secret area (CR 8-4-4-2);
 * the owner orders cards placed together (CR 3-1-7); a Character card's power is its printed power.
 */
import { describe, expect, it } from 'vitest';
import { fill } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choices,
  cardOf,
  choose,
  chooseNone,
  decline,
  game,
  kind,
  offered,
  payWith,
  RED,
  settleYes,
  sortedIds,
} from './helpers-op07-ind-g2.ts';
import { act } from '../helpers.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP07-004';
const OUTLOOK = 'OP07-003'; // Character, power 0
const STERRY = 'OP07-006'; // Character, power 1000
const DEUCE = 'OP07-013'; // Character, power 2000
const TANAKA = 'OP07-008'; // Character, power 3000
const WINK = 'OP07-016'; // Event
const TOP5 = [OUTLOOK, STERRY, DEUCE, TANAKA, WINK];
const FODDER = 'OP01-010';

function setup(top: string[] = TOP5, hand: string[] = [ME, FODDER]) {
  return game({ hand, deck: [...top, ...fill(RED, 10)], costArea: { active: 2, rested: 0 } });
}

function offeredCard(g: TestGame, card: string): string {
  const hit = choices(g).find((i) => cardOf(g, i) === card);
  if (!hit) throw new Error(`${card} is not offered; offered: ${choiceCards(g)}`);
  return hit;
}

function playDadan(g: TestGame, pay = true) {
  act(g, { type: 'playCard', card: g.find('p1', 'hand', ME) });
  if (offered(g, 'p1')) {
    accept(g);
    if (pay) payWith(g, [g.find('p1', 'hand', FODDER)]);
  }
}

describe('OP07-004 Curly.Dadan: [On Play] trash 1 from hand: look at 5, add a Character with ≤2000 power', () => {
  it('happy path: trash the fodder, add [Masked Deuce]; the other four go to the bottom', () => {
    const g = setup();
    playDadan(g);
    choose(g, [offeredCard(g, DEUCE)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([DEUCE]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([FODDER]);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toHaveLength(14);
    expect(deck[0]).toBe(RED);
    expect(deck.slice(-4).sort()).toEqual([OUTLOOK, STERRY, TANAKA, WINK].sort());
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });

  it('candidates are the Characters with 2000 power or less: 0, 1000 and 2000 (not 3000, not an Event)', () => {
    const g = setup();
    playDadan(g);
    expect(choiceCards(g)).toEqual([OUTLOOK, STERRY, DEUCE].sort());
  });

  it('"up to 1": taking none still trashes the cost card; all 5 go to the bottom', () => {
    const g = setup();
    playDadan(g);
    chooseNone(g);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([FODDER]);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toHaveLength(15);
    expect(deck.slice(-5).sort()).toEqual([...TOP5].sort());
  });

  it('only 1 card can be added even when several qualify', () => {
    const g = setup();
    playDadan(g);
    choose(g, [offeredCard(g, STERRY)]);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('"You may": declining the cost looks at nothing; hand and deck are unchanged', () => {
    const g = setup();
    act(g, { type: 'playCard', card: g.find('p1', 'hand', ME) });
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([FODDER]);
    expect(
      g
        .zone('p1', 'deck')
        .map((c) => c.card)
        .slice(0, 5),
    ).toEqual(TOP5);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
    expect(kind(g)).toBe('main');
  });

  it('no card in hand to trash: the cost cannot be paid, nothing is looked at', () => {
    const g = setup(TOP5, [ME]);
    act(g, { type: 'playCard', card: g.find('p1', 'hand', ME) });
    if (offered(g, 'p1')) {
      // The engine may ask and offer no "use"; skipUnusable inside offered() answers it.
    }
    expect(
      g
        .zone('p1', 'deck')
        .map((c) => c.card)
        .slice(0, 5),
    ).toEqual(TOP5);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(kind(g)).toBe('main');
  });

  it('no Character with 2000 power or less in the top 5: nothing to add, all 5 go to the bottom', () => {
    const g = setup([TANAKA, WINK, 'OP01-023', 'OP01-012', 'OP01-018']);
    playDadan(g);
    if (kind(g) === 'choose') chooseNone(g);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck.slice(-5).sort()).toEqual(
      [TANAKA, WINK, 'OP01-023', 'OP01-012', 'OP01-018'].sort(),
    );
  });

  it('the trashed card may be any card from hand (here an Event)', () => {
    const g = setup(TOP5, [ME, WINK, FODDER]);
    act(g, { type: 'playCard', card: g.find('p1', 'hand', ME) });
    accept(g);
    expect(choiceCards(g)).toEqual([WINK, FODDER].sort());
    payWith(g, [g.find('p1', 'hand', WINK)]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([WINK]);
  });

  it('Dadan herself stays on the field whatever is decided', () => {
    const g = setup();
    playDadan(g);
    chooseNone(g);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(3000);
  });
});
