/**
 * OP01-115 Elephant's Marchoo (Purple Event, cost 4, {Animal Kingdom Pirates}/{SMILE}).
 * "[Main] K.O. up to 1 of your opponent's Characters with a cost of 2 or less, then add up to 1
 * DON!! card from your DON!! deck and set it as active.
 * [Trigger] Activate this card's [Main] effect."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  chars,
  choose,
  chooseNone,
  donOf,
  hand,
  mine,
  offeredCards,
  play,
  SC,
  takeMost,
  theirs,
  theyAttack,
  trash,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-115';
const COST2 = SC.sai; // OP01-012 Sai: cost 2
const COST1 = SC.sunny; // P-015: cost 1
const COST3 = SC.marco; // OP01-023: cost 3

function game(p2chars: string[] = [COST2, COST3, COST1], p1: Parameters<typeof mine>[0] = {}) {
  const g = mine({ hand: [U], costArea: { active: 5, rested: 0 }, ...p1 }, { characters: p2chars });
  play(g, g.find('p1', 'hand', U));
  return g;
}

describe('OP01-115 Elephant’s Marchoo', () => {
  it('K.O.s the chosen cost 2 Character (boundary) and trashes the Event', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', COST2)]);
    takeMost(g);
    expect(trash(g, 'p2')).toEqual([COST2]);
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it('offers cost 2 or less (1 and 2), not cost 3', () => {
    const g = game();
    expect(offeredCards(g)).toEqual([COST1, COST2].sort());
  });

  it('then adds 1 DON!! from the DON!! deck as ACTIVE', () => {
    const g = game();
    const before = donOf(g, 'p1');
    choose(g, [g.find('p2', 'characters', COST2)]);
    takeMost(g);
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck - 1);
    expect(after.active).toBe(before.active + 1);
    expect(after.rested).toBe(before.rested);
  });

  it('the cost 4 of the Event is paid by resting 4 DON!!', () => {
    const g = game();
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 4 });
  });

  it('"up to 1": choosing no target still adds the DON!! ("then")', () => {
    const g = game();
    const before = donOf(g, 'p1');
    chooseNone(g);
    takeMost(g);
    expect(chars(g, 'p2')).toHaveLength(3);
    expect(donOf(g, 'p1').active).toBe(before.active + 1);
  });

  it('with no legal target (only a cost 3 Character) the DON!! is still added', () => {
    const g = game([COST3]);
    const before = donOf(g, 'p1');
    takeMost(g);
    expect(chars(g, 'p2')).toEqual([COST3]);
    expect(donOf(g, 'p1').active).toBe(before.active + 1);
  });

  it('only 1 Character is K.O.’d even when several qualify', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', COST1)]);
    takeMost(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('with an empty DON!! deck the K.O. still happens and no DON!! is added', () => {
    const g = mine(
      { hand: [U], costArea: { active: 10, rested: 0 }, donDeck: 0 },
      { characters: [COST2] },
    );
    play(g, g.find('p1', 'hand', U));
    choose(g, [g.find('p2', 'characters', COST2)]);
    takeMost(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(0);
  });

  it('[Trigger]: activating it from Life runs the [Main] effect', () => {
    const g = theirs(
      { life: [U, SC.gordon, SC.gordon, SC.gordon], costArea: { active: 3, rested: 0 } },
      { characters: [COST3, COST2] },
    );
    const before = donOf(g, 'p1');
    theyAttack(g, COST3);
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', COST2)]);
    takeMost(g);
    expect(chars(g, 'p2')).toEqual([COST3]);
    expect(donOf(g, 'p1').active).toBe(before.active + 1);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
