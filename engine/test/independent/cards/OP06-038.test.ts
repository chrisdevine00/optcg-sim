/**
 * OP06-038 The Billion-fold World Trichiliocosm (Event, Green, cost 1, types Straw Hat Crew / Dressrosa).
 *
 * Card text: "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this
 * battle. Then, if you have 8 or more rested cards, that card gains an additional +2000 power
 * during this battle."
 * "[Trigger] K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less."
 *
 * Rules: rested cards are the rested DON!! cards in the cost area, rested Leader, Characters and
 * Stage; the 1 DON!! rested to pay the cost counts (Q&A: 7 rested + 1 DON!! rested to pay = 8
 * gives +4000). DON!! given to a card are not counted (Q&A: 3 rested DON!!, rested Leader and
 * Character with 3 given DON!! is not 8).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  canCounterWith,
  choiceCards,
  choose,
  chooseIfAsked,
  chooseNone,
  eventCounterTargets,
  kind,
  useCounter,
} from './kit.ts';
import {
  attackLeader,
  charsOf,
  endCounter,
  SC,
  side,
  theirTurn,
  trashOf,
} from './helpers-op06-ind-g2.ts';
import type { CardPlacement, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const EV = 'OP06-038';
const R = (card: string): CardPlacement => ({ card, rested: true });

/** p2's Hajrudin (6000) attacks p1's Leader; p1 is in the Counter Step holding the Event. */
function game(p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(SC.luffy, SC.sunny, {
      hand: [EV],
      costArea: { active: 1, rested: 0 },
      characters: [SC.c1],
      ...p1,
    }),
    side(SC.croc, SC.c1, { characters: [SC.c4] }),
  );
  attack(g, g.find('p2', 'characters', SC.c4), g.leader('p1'));
  passBlock(g);
  return g;
}

/** Use the Event on `target` and return how much its power rose. */
function boost(g: TestGame, target: string): number {
  const before = g.power(target)!;
  useCounter(g, g.find('p1', 'hand', EV), target);
  chooseIfAsked(g, [target]);
  return g.power(target)! - before;
}

describe('OP06-038 Trichiliocosm: [Counter] +2000 (+2000 more with 8 or more rested cards); [Trigger] K.O. a rested cost <= 3 Character', () => {
  it('with fewer than 8 rested cards: +2000 to the Leader', () => {
    const g = game();
    expect(boost(g, g.leader('p1'))).toBe(2000);
  });

  it('a Character can be the target too', () => {
    const g = game();
    const c = g.find('p1', 'characters', SC.c1);
    expect(boost(g, c)).toBe(2000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('targets: the Leader or one of your Characters', () => {
    const g = game();
    expect(eventCounterTargets(g, g.find('p1', 'hand', EV)).sort()).toEqual(
      [g.leader('p1'), g.find('p1', 'characters', SC.c1)].sort(),
    );
  });

  it('Q&A: 7 rested cards plus the DON!! rested to pay the cost = 8: +4000 in all', () => {
    // 3 rested DON!!, rested Leader, 3 rested Characters = 7 before paying; paying rests an 8th.
    const g = game({
      costArea: { active: 1, rested: 3 },
      leader: { card: SC.luffy, rested: true },
      characters: [R(SC.c1), R(SC.c2), R(SC.c3)],
    });
    expect(boost(g, g.find('p1', 'characters', SC.c1))).toBe(4000);
  });

  it('7 rested cards after paying: only +2000', () => {
    const g = game({
      costArea: { active: 1, rested: 3 },
      leader: { card: SC.luffy, rested: true },
      characters: [R(SC.c1), R(SC.c2)],
    });
    expect(boost(g, g.find('p1', 'characters', SC.c1))).toBe(2000);
  });

  it('a rested Stage counts toward the 8', () => {
    const g = game({
      costArea: { active: 1, rested: 3 },
      leader: { card: SC.luffy, rested: true },
      stage: R('OP06-041'),
      characters: [R(SC.c1), R(SC.c2)],
    });
    expect(boost(g, g.leader('p1'))).toBe(4000);
  });

  it('Q&A: DON!! given to a card are not counted as rested cards', () => {
    const g = game({
      costArea: { active: 1, rested: 2 },
      leader: { card: SC.luffy, rested: true, don: 3 },
      characters: [R(SC.c1)],
    });
    // 3 rested DON!! (including the one paid) + Leader + Character = 5; the 3 given DON!! make 8 only if counted.
    expect(boost(g, g.find('p1', 'characters', SC.c1))).toBe(2000);
  });

  it('the boost lasts for the battle only', () => {
    const g = game();
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.life('p1')).toBe(4);
  });

  it('costs 1: not usable with no active DON!!', () => {
    const g = game({ costArea: { active: 0, rested: 1 } });
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, g.find('p1', 'hand', EV))).toBe(false);
  });
});

describe('OP06-038 Trichiliocosm: [Trigger] K.O. up to 1 rested opposing Character with cost 3 or less', () => {
  function trig(p2Chars: (string | CardPlacement)[]) {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { life: [EV, SC.sunny, SC.sunny, SC.sunny] }),
      side(SC.croc, SC.c1, { characters: [SC.c4, ...p2Chars] }),
    );
    attackLeader(g, g.find('p2', 'characters', SC.c4));
    endCounter(g);
    act(g, { type: 'trigger', activate: true });
    return g;
  }

  it('K.O.s a rested cost-3 Character', () => {
    const g = trig([R(SC.c3), R(SC.c5), SC.c2]);
    expect(choiceCards(g)).toEqual([SC.c3]);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(trashOf(g, 'p2')).toEqual([SC.c3]);
    expect(charsOf(g, 'p2')).toEqual([SC.c2, SC.c4, SC.c5].sort());
  });

  it('"up to 1": may choose none', () => {
    const g = trig([R(SC.c3)]);
    chooseNone(g);
    expect(charsOf(g, 'p2')).toHaveLength(2);
  });
});
