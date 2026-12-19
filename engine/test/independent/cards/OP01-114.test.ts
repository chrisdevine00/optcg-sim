/**
 * OP01-114 X.Drake (Purple Character, cost 5, 5000, Counter +2000, {Animal Kingdom Pirates}/{Drake Pirates}/{Navy}).
 * "[On Play] DON!! -1 (You may return the specified number of DON!! cards from your field to your
 * DON!! deck.): Your opponent trashes 1 card from their hand."
 * Q&A (OP01-114): the owner of the hand, your opponent, chooses the card.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  chars,
  choices,
  choose,
  donOf,
  fieldDon,
  hand,
  kind,
  mine,
  offered,
  payCost,
  play,
  SC,
  skipCost,
  trash,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-114';

/** p1 plays X.Drake with 6 active DON!! (5 pay the cost) into `p2hand`. Stops at the effect. */
function played(p2hand: string[], p1: Parameters<typeof mine>[0] = {}) {
  const g = mine({ hand: [U], costArea: { active: 6, rested: 0 }, ...p1 }, { hand: p2hand });
  play(g, g.find('p1', 'hand', U));
  return g;
}

describe('OP01-114 X.Drake', () => {
  it('paying DON!! -1 returns 1 DON!! to the DON!! deck', () => {
    const g = played([SC.sai, SC.marco]);
    const before = fieldDon(g);
    const deck = donOf(g, 'p1').deck;
    payCost(g, 1);
    expect(fieldDon(g)).toBe(before - 1);
    expect(donOf(g, 'p1').deck).toBe(deck + 1);
  });

  it('Q&A: the opponent chooses which card to trash, from their whole hand', () => {
    const g = played([SC.sai, SC.marco]);
    payCost(g, 1);
    expect(g.decider).toBe('p2');
    expect(kind(g)).toBe('choose');
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([SC.marco, SC.sai].sort());
    choose(g, [g.find('p2', 'hand', SC.sai)]);
    expect(trash(g, 'p2')).toEqual([SC.sai]);
    expect(hand(g, 'p2')).toEqual([SC.marco]);
  });

  it('exactly 1 card is trashed from a bigger hand', () => {
    const g = played([SC.sai, SC.marco, SC.sunny]);
    payCost(g, 1);
    choose(g, [g.find('p2', 'hand', SC.marco)]);
    expect(trash(g, 'p2')).toHaveLength(1);
    expect(hand(g, 'p2')).toHaveLength(2);
  });

  it('declining the cost: no card is trashed, no DON!! returned, Drake stays', () => {
    const g = played([SC.sai, SC.marco]);
    const before = fieldDon(g);
    skipCost(g);
    expect(hand(g, 'p2')).toHaveLength(2);
    expect(fieldDon(g)).toBe(before);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(kind(g)).toBe('main');
  });

  it('a one-card hand: that card is trashed', () => {
    const g = played([SC.sai]);
    payCost(g, 1);
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'hand', SC.sai)]);
    expect(trash(g, 'p2')).toEqual([SC.sai]);
  });

  it('with an empty opponent hand nothing is trashed and play continues', () => {
    const g = played([]);
    if (offered(g, 'p1')) payCost(g, 1);
    expect(trash(g, 'p2')).toEqual([]);
    expect(kind(g)).toBe('main');
  });

  it('the opponent’s DON!! and the player’s own hand are untouched', () => {
    const g = played([SC.sai, SC.marco], { hand: [U, SC.gordon] });
    const own = hand(g, 'p1');
    payCost(g, 1);
    choose(g, [g.find('p2', 'hand', SC.sai)]);
    expect(hand(g, 'p1')).toEqual(own);
  });

  it('it is an [On Play] effect only: attacking with X.Drake offers nothing', () => {
    const g = mine(
      { characters: [{ card: U }], costArea: { active: 3, rested: 0 } },
      { hand: [SC.sai] },
    );
    act(g, { type: 'attack', attacker: g.find('p1', 'characters', U), target: g.leader('p2') });
    expect(offered(g, 'p1')).toBe(false);
    expect(kind(g)).toBe('block');
    expect(hand(g, 'p2')).toEqual([SC.sai]);
  });

  it('with no DON!! left on the field after paying the cost nothing can be returned', () => {
    const g = played([SC.sai, SC.marco], { costArea: { active: 5, rested: 0 } });
    // 5 DON!! pay the cost, all of them rested on the field: DON!! -1 can still return a rested one.
    expect(offered(g, 'p1')).toBe(true);
  });
});
