/**
 * OP01-117 Sheep's Horn (Purple Event, cost 2, {Animal Kingdom Pirates}/{SMILE}).
 * "[Main] DON!! -1 (You may return the specified number of DON!! cards from your field to your DON!!
 * deck.): Rest up to 1 of your opponent's Characters with a cost of 6 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  chooseNone,
  choose,
  donOf,
  fieldDon,
  hand,
  kind,
  mine,
  offered,
  offeredCards,
  payCost,
  play,
  SC,
  skipCost,
  takeDamage,
  theirs,
  theyAttack,
  trash,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-117';

function game(p2chars: NonNullable<Parameters<typeof mine>[1]>['characters'], active = 4) {
  const g = mine({ hand: [U], costArea: { active, rested: 0 } }, { characters: p2chars });
  play(g, g.find('p1', 'hand', U));
  return g;
}

describe('OP01-117 Sheep’s Horn', () => {
  it('rests the chosen Character with cost 6 or less (boundary: Thatch, cost 6)', () => {
    const g = game([SC.thatch, SC.marco]);
    payCost(g, 1);
    choose(g, [g.find('p2', 'characters', SC.thatch)]);
    expect(g.card(g.find('p2', 'characters', SC.thatch)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', SC.marco)).rested).toBe(false);
  });

  it('does not offer a cost 7 Character (LittleOars Jr.)', () => {
    const g = game([SC.littleOars, SC.thatch]);
    payCost(g, 1);
    expect(offeredCards(g)).toEqual([SC.thatch]);
  });

  it('returns 1 DON!! to the DON!! deck as the cost', () => {
    const g = game([SC.marco]);
    const before = fieldDon(g);
    const deck = donOf(g, 'p1').deck;
    payCost(g, 1);
    expect(fieldDon(g)).toBe(before - 1);
    expect(donOf(g, 'p1').deck).toBe(deck + 1);
  });

  it('the Event costs 2 DON!! to play, besides the DON!! -1', () => {
    const g = game([SC.marco]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 2 });
  });

  it('declining the cost: nothing is rested, no DON!! returned', () => {
    const g = game([SC.marco]);
    const before = fieldDon(g);
    expect(offered(g, 'p1')).toBe(true);
    skipCost(g);
    expect(g.card(g.find('p2', 'characters', SC.marco)).rested).toBe(false);
    expect(fieldDon(g)).toBe(before);
  });

  it('"up to 1": pay the cost and rest nobody', () => {
    const g = game([SC.marco]);
    payCost(g, 1);
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', SC.marco)).rested).toBe(false);
  });

  it('rests only 1 Character, never the Leader', () => {
    const g = game([SC.marco, SC.sai]);
    payCost(g, 1);
    expect(offeredCards(g)).toEqual([SC.marco, SC.sai].sort());
    choose(g, [g.find('p2', 'characters', SC.sai)]);
    expect(g.card(g.leader('p2')).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', SC.marco)).rested).toBe(false);
  });

  it('the Event goes to the trash after use', () => {
    const g = game([SC.marco]);
    payCost(g, 1);
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    expect(trash(g, 'p1')).toEqual([U]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(kind(g)).toBe('main');
  });

  it('it has no [Trigger]: revealed from Life it cannot be activated and goes to hand', () => {
    const g = theirs({ life: [U, SC.gordon, SC.gordon, SC.gordon] }, { characters: [SC.marco] });
    theyAttack(g, SC.marco);
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
    takeDamage(g);
    expect(hand(g, 'p1')).toEqual([U]);
  });
});
