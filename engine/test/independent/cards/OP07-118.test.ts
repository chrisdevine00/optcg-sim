/**
 * OP07-118 Sabo (Character, Yellow, cost 8, 9000, no Counter, type Revolutionary Army).
 *
 * Card text (cards/data):
 *   "[On Play] You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a
 *    cost of 5 or less and up to 1 of your opponent's Characters with a cost of 3 or less."
 *
 * Rules: the cost is optional and paid in full (RL-31); "up to 1 ... and up to 1 ..." are two
 * separate slots, each allows 0 (CR 8-4-4-1), and one card cannot fill both; a cost-3 Character may
 * be taken by either slot. Only the opponent's Characters; K.O. sends them to the owner's trash.
 */
import { describe, expect, it } from 'vitest';
import { decision, play } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  decline,
  kind,
  offered,
  payWith,
  VAN,
} from './kit.ts';
import { C, mine } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(p2: Partial<PlayerSpec> = {}, p1: Partial<PlayerSpec> = {}) {
  return mine(
    { hand: [C.sabo, VAN.sai, VAN.mohji], costArea: { active: 8, rested: 0 }, ...p1 },
    { characters: [VAN.kingdew, VAN.hajrudin, VAN.marco, VAN.sai], ...p2 },
  );
}

/** Play Sabo, accept the cost and trash `pay` from hand. */
function start(g: ReturnType<typeof game>, pay: string = VAN.sai) {
  play(g, g.find('p1', 'hand', C.sabo));
  if (offered(g, 'p1')) accept(g);
  if (kind(g) === 'choose') payWith(g, [g.find('p1', 'hand', pay)]);
}

describe('OP07-118 Sabo: [On Play] trash 1 card from hand: K.O. one cost-5-or-less and one cost-3-or-less Character', () => {
  it('happy path: a cost-5 and a cost-3 Character are both K.O.’d and the hand card is trashed', () => {
    const g = game();
    start(g);
    choose(g, [g.find('p2', 'characters', VAN.kingdew)]);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(
      g
        .zone('p2', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.hajrudin, VAN.sai].sort());
    expect(
      g
        .zone('p2', 'trash')
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.kingdew, VAN.marco].sort());
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([VAN.sai]);
  });

  it('the first slot offers cost 5 or less (not 6), the second only cost 3 or less', () => {
    const g = game({ characters: [VAN.thatch, VAN.kingdew, VAN.hajrudin, VAN.marco, VAN.sai] });
    start(g);
    const first = choiceCards(g);
    expect(first).not.toContain(VAN.thatch);
    expect(first).toContain(VAN.kingdew);
    expect(first).toContain(VAN.hajrudin);
    choose(g, [g.find('p2', 'characters', VAN.hajrudin)]);
    expect(choiceCards(g).sort()).toEqual([VAN.marco, VAN.sai].sort());
  });

  it('a card K.O.’d in the first slot cannot be taken again in the second', () => {
    const g = game({ characters: [VAN.marco, VAN.kingdew] });
    start(g);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    if (kind(g) === 'choose') expect(choiceCards(g)).not.toContain(VAN.marco);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([VAN.kingdew]);
  });

  it('with only one eligible Character (cost 3) just that one is K.O.’d, not two', () => {
    const g = game({ characters: [VAN.marco, VAN.thatch] });
    start(g);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([VAN.thatch]);
  });

  it('"up to 1" in each slot: choosing none in both K.O.s nothing, the hand card is still trashed', () => {
    const g = game();
    start(g);
    chooseNone(g);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });

  it('"You may": declining trashes nothing and K.O.s nothing', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.sabo));
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
    expect(decision(g)).toMatchObject({ kind: 'main' });
  });

  it('with an empty hand the cost cannot be paid: no K.O.', () => {
    const g = mine(
      { hand: [C.sabo], costArea: { active: 8, rested: 0 } },
      { characters: [VAN.kingdew, VAN.marco] },
    );
    play(g, g.find('p1', 'hand', C.sabo));
    if (offered(g, 'p1')) {
      try {
        accept(g);
      } catch {
        /* cannot accept */
      }
    }
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('I choose which hand card is trashed (the other stays)', () => {
    const g = game();
    start(g, VAN.mohji);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([VAN.mohji]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([VAN.sai]);
  });

  it('only the opponent’s Characters are K.O. targets (my own cost-1 Character is not offered)', () => {
    const g = game({}, { characters: [VAN.sunny] });
    start(g);
    expect(choiceCards(g)).not.toContain(VAN.sunny);
  });
});
