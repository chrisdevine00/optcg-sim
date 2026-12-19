/**
 * OP01-106 Basil Hawkins (Purple Character, cost 4, 2000, Counter +1000, {Animal Kingdom Pirates}/{Hawkins Pirates}).
 * "[On Play] Add up to 1 DON!! card from your DON!! deck and rest it. [Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  chars,
  donOf,
  hand,
  kind,
  mine,
  play,
  SC,
  takeMost,
  theirs,
  theyAttack,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-106';

describe('OP01-106 Basil Hawkins', () => {
  it('[On Play] adds 1 DON!! from the DON!! deck to the cost area, rested', () => {
    const g = mine({ hand: [U], costArea: { active: 4, rested: 0 } });
    play(g, g.find('p1', 'hand', U));
    takeMost(g);
    const d = donOf(g, 'p1');
    expect(d.rested).toBe(5); // 4 rested to pay the cost + 1 added rested
    expect(d.active).toBe(0);
    expect(d.deck).toBe(5);
  });

  it('the added DON!! is rested, not active (cannot pay for another card this turn)', () => {
    const g = mine({ hand: [U, SC.sunny], costArea: { active: 4, rested: 0 } });
    play(g, g.find('p1', 'hand', U));
    takeMost(g);
    expect(donOf(g, 'p1').active).toBe(0);
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
  });

  it('adds at most 1 ("up to 1") even with a full DON!! deck', () => {
    const g = mine({ hand: [U], costArea: { active: 4, rested: 0 } });
    const before = donOf(g, 'p1').deck;
    play(g, g.find('p1', 'hand', U));
    takeMost(g);
    expect(donOf(g, 'p1').deck).toBe(before - 1);
  });

  it('with an empty DON!! deck nothing is added and play continues', () => {
    const g = mine({ hand: [U], costArea: { active: 10, rested: 0 }, donDeck: 0 });
    play(g, g.find('p1', 'hand', U));
    takeMost(g);
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(donOf(g, 'p1').rested + donOf(g, 'p1').active).toBe(10);
    expect(kind(g)).toBe('main');
  });

  it('the effect is not repeated by attacking (an [On Play] effect only)', () => {
    const g = mine({ characters: [U], costArea: { active: 4, rested: 0 } });
    const before = donOf(g, 'p1').deck;
    act(g, { type: 'attack', attacker: g.find('p1', 'characters', U), target: g.leader('p2') });
    expect(donOf(g, 'p1').deck).toBe(before);
  });

  it('[Trigger]: Hawkins is played from Life and stays on the field', () => {
    const g = theirs({ life: [U, SC.gordon, SC.gordon, SC.gordon] }, { characters: [SC.marco] });
    theyAttack(g, SC.marco);
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g, 'p1')).toEqual([U]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[Trigger] play also fires [On Play]: 1 DON!! is added, rested', () => {
    const g = theirs(
      { life: [U, SC.gordon, SC.gordon, SC.gordon], costArea: { active: 3, rested: 0 } },
      { characters: [SC.marco] },
    );
    const before = donOf(g, 'p1');
    theyAttack(g, SC.marco);
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    takeMost(g);
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck - 1);
    expect(after.rested).toBe(before.rested + 1);
    expect(after.active).toBe(before.active);
  });

  it('[Trigger] declined: Hawkins goes to hand and no DON!! is added', () => {
    const g = theirs(
      { life: [U, SC.gordon, SC.gordon, SC.gordon], costArea: { active: 3, rested: 0 } },
      { characters: [SC.marco] },
    );
    const before = donOf(g, 'p1');
    theyAttack(g, SC.marco);
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([U]);
    expect(donOf(g, 'p1').deck).toBe(before.deck);
  });
});
