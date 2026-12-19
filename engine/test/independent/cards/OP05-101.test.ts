/**
 * OP05-101 Ohm (Character, Yellow, cost 4, 5000, Counter +1000, types Sky Island / Vassals).
 *
 * Card text (cards/data):
 *   "If you have 2 or less Life cards, this Character gains +1000 power. [On Play] Look at 5 cards
 *    from the top of your deck; reveal up to 1 [Holly] and add it to your hand. Then, place the rest
 *    at the bottom of your deck in any order and play up to 1 [Holly] from your hand."
 *
 * Rules: only the top 5 are looked at; "up to 1" allows 0 (CR 8-4-4-1). Q&A (printed under OP05-100):
 * without revealing a [Holly], a [Holly] already in hand can still be played. The played Holly
 * pays no cost. The +1000 is a continuous effect on either turn.
 */
import { describe, expect, it } from 'vitest';
import { act, fill } from '../helpers.ts';
import { choose, chooseNone, kind, myTurn, reachablePickSets, side } from './kit.ts';
import { cards, orderFirst, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const OHM = 'OP05-101';
const HOLLY = SC.holly;

function play(p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [OHM],
      costArea: { active: 4, rested: 0 },
      deck: [SC.sai, HOLLY, SC.marco, SC.kingdew, SC.thatch, SC.hajrudin, ...fill(SC.mohji, 3)],
      ...p1,
    }),
    side(SC.luffy, SC.sunny),
  );
  act(g, { type: 'playCard', card: g.find('p1', 'hand', OHM) });
  return g;
}

describe('OP05-101 Ohm: +1000 with 2 or less Life; [On Play] look at 5, add a [Holly], rest to the bottom, play a [Holly]', () => {
  it('only [Holly] can be revealed: the look at 5 offers just the Holly', () => {
    const g = play();
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sets).toEqual([HOLLY]);
  });

  it('happy path: Holly is added to hand, then played from hand; the other 4 go to the bottom', () => {
    const g = play();
    choose(g, [g.find('p1', 'deck', HOLLY)]);
    orderFirst(g);
    choose(g, [g.find('p1', 'hand', HOLLY)]);
    expect(cards(g, 'p1', 'characters').sort()).toEqual(sorted([OHM, HOLLY]));
    expect(cards(g, 'p1', 'hand')).toEqual([]);
    const deck = cards(g, 'p1', 'deck');
    expect(deck).toHaveLength(8);
    expect(deck.slice(0, 1)).toEqual([SC.hajrudin]);
    expect(sorted(deck.slice(-4))).toEqual(sorted([SC.sai, SC.marco, SC.kingdew, SC.thatch]));
  });

  it('only the top 5 are looked at: a Holly in 6th place is not offered', () => {
    const g = play({
      deck: [SC.sai, SC.marco, SC.kingdew, SC.thatch, SC.hajrudin, HOLLY, ...fill(SC.mohji, 3)],
    });
    // Nothing to reveal: the engine may skip the empty pick or show it empty.
    expect(
      kind(g) === 'choose' ? [...reachablePickSets(g, 1)].filter((x) => x !== '') : [],
    ).toEqual([]);
  });

  it('"up to 1": revealing nothing still puts all 5 at the bottom', () => {
    const g = play();
    chooseNone(g);
    orderFirst(g);
    const deck = cards(g, 'p1', 'deck');
    expect(deck).toHaveLength(9);
    expect(deck.slice(0, 4)).toEqual([SC.hajrudin, SC.mohji, SC.mohji, SC.mohji]);
    expect(sorted(deck.slice(-5))).toEqual(
      sorted([SC.sai, HOLLY, SC.marco, SC.kingdew, SC.thatch]),
    );
  });

  it('Q&A: with no [Holly] revealed, a [Holly] already in hand can still be played', () => {
    const g = play({ hand: [OHM, HOLLY] });
    chooseNone(g);
    orderFirst(g);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', HOLLY)]);
    expect(cards(g, 'p1', 'characters')).toContain(HOLLY);
  });

  it('"up to 1": the Holly may be kept in hand instead of played', () => {
    const g = play();
    choose(g, [g.find('p1', 'deck', HOLLY)]);
    orderFirst(g);
    chooseNone(g);
    expect(cards(g, 'p1', 'hand')).toEqual([HOLLY]);
    expect(cards(g, 'p1', 'characters')).toEqual([OHM]);
  });

  it('only a [Holly] can be played from hand (a Marco in hand is not offered)', () => {
    const g = play({ hand: [OHM, HOLLY, SC.marco] });
    chooseNone(g);
    orderFirst(g);
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sets).toEqual([HOLLY]);
  });

  it('Ohm gains +1000 with 2 or less Life: 6000 at 2 Life', () => {
    const g = myTurn(
      side(SC.crocodile, SC.mohji, {
        characters: [OHM],
        life: fill(SC.mohji, 2),
        deck: fill(SC.mohji, 5),
      }),
      side(SC.luffy, SC.sunny),
    );
    expect(g.power(g.find('p1', 'characters', OHM))).toBe(6000);
  });

  it('no bonus with 3 Life (5000), and the bonus is back at 0 Life (6000)', () => {
    const three = myTurn(
      side(SC.crocodile, SC.mohji, {
        characters: [OHM],
        life: fill(SC.mohji, 3),
        deck: fill(SC.mohji, 5),
      }),
      side(SC.luffy, SC.sunny),
    );
    expect(three.power(three.find('p1', 'characters', OHM))).toBe(5000);
    const zero = myTurn(
      side(SC.crocodile, SC.mohji, { characters: [OHM], life: [], deck: fill(SC.mohji, 5) }),
      side(SC.luffy, SC.sunny),
    );
    expect(zero.power(zero.find('p1', 'characters', OHM))).toBe(6000);
  });
});
