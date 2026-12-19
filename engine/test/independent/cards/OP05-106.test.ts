/**
 * OP05-106 Shura (Character, Yellow, cost 2, 2000, Counter +1000, types Sky Island / Vassals).
 *
 * Card text (cards/data):
 *   "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 [Sky Island] type card
 *    other than [Shura] and add it to your hand. Then, place the rest at the bottom of your deck in
 *    any order."
 *   "[Trigger] Play this card."
 *
 * Rules: only the top 5 are looked at; "up to 1" allows 0 (CR 8-4-4-1); the type is {Sky Island}
 * (any card type: Character, Event or Stage); a card named Shura is excluded. [Trigger] plays it.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, fill, passBlock } from '../helpers.ts';
import { choose, chooseNone, kind, myTurn, reachablePickSets, side, theirTurn } from './kit.ts';
import { cards, orderFirst, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const SHU = 'OP05-106';
const SKY_EVENT = 'OP05-116'; // Hino Bird Zap: Yellow Event, Sky Island
const SKY_STAGE = 'OP05-117'; // Upper Yard: Yellow Stage, Sky Island

function play(p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [SHU],
      costArea: { active: 2, rested: 0 },
      deck: [SC.sai, SC.holly, SC.marco, SC.genbo, SC.thatch, SC.kingdew, ...fill(SC.mohji, 3)],
      ...p1,
    }),
    side(SC.luffy, SC.sunny),
  );
  act(g, { type: 'playCard', card: g.find('p1', 'hand', SHU) });
  return g;
}

describe('OP05-106 Shura: [On Play] look at 5, add a {Sky Island} card (not Shura); [Trigger] play this card', () => {
  it('only {Sky Island} cards among the top 5 are offered (Holly and Genbo, not Sai, Marco, Thatch)', () => {
    const g = play();
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sorted(sets)).toEqual(sorted([SC.holly, SC.genbo]));
  });

  it('happy path: the chosen card is added to hand and the other 4 go to the bottom', () => {
    const g = play();
    choose(g, [g.find('p1', 'deck', SC.holly)]);
    orderFirst(g);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.holly]);
    const deck = cards(g, 'p1', 'deck');
    expect(deck).toHaveLength(8);
    expect(deck[0]).toBe(SC.kingdew);
    expect(sorted(deck.slice(-4))).toEqual(sorted([SC.sai, SC.marco, SC.genbo, SC.thatch]));
  });

  it('"other than [Shura]": another Shura in the top 5 is not offered', () => {
    const g = play({
      deck: [SHU, SC.holly, SC.marco, SC.sai, SC.thatch, SC.kingdew, ...fill(SC.mohji, 3)],
    });
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sets).toEqual([SC.holly]);
  });

  it('a {Sky Island} Event and Stage may be revealed too (any card type)', () => {
    const g = play({
      deck: [SKY_EVENT, SKY_STAGE, SC.marco, SC.sai, SC.thatch, SC.kingdew, ...fill(SC.mohji, 3)],
    });
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sorted(sets)).toEqual(sorted([SKY_EVENT, SKY_STAGE]));
  });

  it('only the top 5 are looked at: a {Sky Island} card in 6th place is not offered', () => {
    const g = play({
      deck: [SC.sai, SC.marco, SC.kingdew, SC.thatch, SC.hajrudin, SC.holly, ...fill(SC.mohji, 3)],
    });
    expect(
      kind(g) === 'choose' ? [...reachablePickSets(g, 1)].filter((x) => x !== '') : [],
    ).toEqual([]);
  });

  it('"up to 1": revealing nothing puts all 5 at the bottom and leaves the hand empty', () => {
    const g = play();
    chooseNone(g);
    orderFirst(g);
    expect(cards(g, 'p1', 'hand')).toEqual([]);
    expect(cards(g, 'p1', 'deck')).toHaveLength(9);
    expect(sorted(cards(g, 'p1', 'deck').slice(-5))).toEqual(
      sorted([SC.sai, SC.holly, SC.marco, SC.genbo, SC.thatch]),
    );
  });

  it('only 1 card may be added even when two qualify', () => {
    const g = play();
    choose(g, [g.find('p1', 'deck', SC.holly)]);
    orderFirst(g);
    expect(cards(g, 'p1', 'hand')).toHaveLength(1);
  });

  it('[Trigger]: activating it plays Shura (its [On Play] then resolves too)', () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, {
        life: [SHU, ...fill(SC.mohji, 3)],
        deck: [SC.holly, ...fill(SC.mohji, 5)],
      }),
      side(SC.luffy, SC.sunny),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(cards(g, 'p1', 'characters')).toEqual([SHU]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    // its [On Play] looks at the top 5 and offers the Holly
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'deck', SC.holly)]);
    orderFirst(g);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.holly]);
  });

  it('[Trigger] declined: Shura goes to the hand and is not played', () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, { life: [SHU, ...fill(SC.mohji, 3)], deck: fill(SC.mohji, 5) }),
      side(SC.luffy, SC.sunny),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(cards(g, 'p1', 'hand')).toEqual([SHU]);
    expect(cards(g, 'p1', 'characters')).toEqual([]);
  });
});
