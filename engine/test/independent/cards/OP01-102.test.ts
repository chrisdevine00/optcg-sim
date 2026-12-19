/**
 * OP01-102 Jack (Purple Character, cost 3, 4000, Counter +1000, {Animal Kingdom Pirates}).
 * "[When Attacking] DON!! -1 (You may return the specified number of DON!! cards from your field to
 * your DON!! deck.): Your opponent trashes 1 card from their hand."
 * Q&A (OP01-102): the card is chosen by the owner of the hand (the opponent), who is not told which
 * card the attacker would pick; the opponent's hand is face down.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  choices,
  choose,
  donOf,
  fieldDon,
  hand,
  kind,
  mine,
  offered,
  payCost,
  skipCost,
  SC,
  trash,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-102';

/** Jack attacks p2's Leader with `costArea` DON!! on p1's field and `p2hand` in p2's hand. */
function attackWith(p2hand: string[], p1: Parameters<typeof mine>[0] = {}) {
  const g = mine({ characters: [U], costArea: { active: 3, rested: 0 }, ...p1 }, { hand: p2hand });
  act(g, { type: 'attack', attacker: g.find('p1', 'characters', U), target: g.leader('p2') });
  return g;
}

describe('OP01-102 Jack', () => {
  it('paying DON!! -1 returns 1 DON!! to the DON!! deck', () => {
    const g = attackWith([SC.sai, SC.marco]);
    const before = fieldDon(g);
    const deck = donOf(g, 'p1').deck;
    payCost(g, 1, 'costActive');
    expect(fieldDon(g)).toBe(before - 1);
    expect(donOf(g, 'p1').deck).toBe(deck + 1);
  });

  it('the opponent trashes exactly 1 card from their hand', () => {
    const g = attackWith([SC.sai, SC.marco]);
    payCost(g, 1, 'costActive');
    expect(g.decider).toBe('p2');
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'hand', SC.marco)]);
    expect(trash(g, 'p2')).toEqual([SC.marco]);
    expect(hand(g, 'p2')).toEqual([SC.sai]);
  });

  it('Q&A: the opponent (owner of the hand) picks the card, offered both cards of the hand', () => {
    const g = attackWith([SC.sai, SC.marco]);
    payCost(g, 1, 'costActive');
    expect(g.decider).toBe('p2');
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([SC.marco, SC.sai].sort());
  });

  it('declining the cost: nothing is trashed and no DON!! is returned', () => {
    const g = attackWith([SC.sai, SC.marco]);
    const before = fieldDon(g);
    skipCost(g);
    expect(hand(g, 'p2')).toHaveLength(2);
    expect(trash(g, 'p2')).toEqual([]);
    expect(fieldDon(g)).toBe(before);
    expect(kind(g)).toBe('block');
  });

  it('with only 1 card in the opponent’s hand that card is trashed', () => {
    const g = attackWith([SC.sai]);
    payCost(g, 1, 'costActive');
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'hand', SC.sai)]);
    expect(trash(g, 'p2')).toEqual([SC.sai]);
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('with an empty opponent hand the effect is harmless and the attack continues', () => {
    const g = attackWith([]);
    if (offered(g, 'p1')) payCost(g, 1, 'costActive');
    expect(trash(g, 'p2')).toEqual([]);
    expect(kind(g)).toBe('block');
  });

  it('only 1 card is trashed even with a large hand', () => {
    const g = attackWith([SC.sai, SC.marco, SC.sunny, SC.gordon]);
    payCost(g, 1, 'costActive');
    choose(g, [g.find('p2', 'hand', SC.sunny)]);
    expect(trash(g, 'p2')).toHaveLength(1);
    expect(hand(g, 'p2')).toHaveLength(3);
  });

  it('with no DON!! on the field the cost cannot be paid and nothing is trashed', () => {
    const g = attackWith([SC.sai, SC.marco], { costArea: { active: 0, rested: 0 } });
    if (offered(g, 'p1')) skipCost(g);
    expect(hand(g, 'p2')).toHaveLength(2);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('it is a [When Attacking] effect: playing Jack does nothing to the opponent’s hand', () => {
    const g = mine({ hand: [U], costArea: { active: 5, rested: 0 } }, { hand: [SC.sai, SC.marco] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', U) });
    expect(hand(g, 'p2')).toHaveLength(2);
  });
});
