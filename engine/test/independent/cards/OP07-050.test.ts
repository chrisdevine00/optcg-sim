/**
 * OP07-050 Boa Sandersonia (Character, Blue, cost 3, 3000, Counter 2000, type Kuja Pirates).
 *
 * Card text: "[On Play] If you have 2 or more [Amazon Lily] or [Kuja Pirates] type Characters on your
 * field, return up to 1 of your opponent's Characters with a cost of 3 or less to the owner's hand."
 *
 * Rules: the condition is checked when the [On Play] resolves, by which time Sandersonia is on the
 * field and counts herself (she is a Kuja Pirates Character). Only Characters count, not the Leader.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  myTurn,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(characters: string[], leader: string = G3.luffy, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(leader, BLUE, { hand: [C.sandersonia], costArea: { active: 3, rested: 0 }, characters }),
    side(G3.luffy, RED, { characters: [VAN.sai, VAN.marco, VAN.hajrudin], ...p2 }),
  );
}

const cast = (g: ReturnType<typeof game>) => play(g, g.find('p1', 'hand', C.sandersonia));

describe('OP07-050 Boa Sandersonia: [On Play] with 2+ Amazon Lily / Kuja Pirates Characters, bounce cost <=3', () => {
  it('happy path: with one other Kuja Pirates Character (she counts herself) an opposing cost-3 Character returns to hand', () => {
    const g = game([G3.hancockKuja6]);
    cast(g);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.marco]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.hajrudin, VAN.sai].sort());
  });

  it('an [Amazon Lily] Character also counts toward the 2', () => {
    const g = game([G3.sweetpea]);
    cast(g);
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.sai]);
  });

  it('only Sandersonia herself (1 matching Character): nothing happens', () => {
    const g = game([VAN.mohji]);
    cast(g);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.hajrudin, VAN.marco, VAN.sai].sort());
    expect(count(g, 'p2', 'hand')).toBe(0);
  });

  it('a Kuja Pirates Leader does not count: Leader + Sandersonia is only 1 Character', () => {
    const g = game([], G3.kujaLeader);
    cast(g);
    expect(count(g, 'p2', 'characters')).toBe(3);
    expect(count(g, 'p2', 'hand')).toBe(0);
  });

  it('a rested Kuja Pirates Character still counts', () => {
    const g = game([{ card: G3.hancockKuja6, rested: true } as unknown as string]);
    cast(g);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(count(g, 'p2', 'hand')).toBe(1);
  });

  it('target filter: cost 2 and 3 are offered, cost 4 is not; Sandersonia’s own side is not offered', () => {
    const g = game([G3.sweetpea]);
    cast(g);
    expect(choiceCards(g)).toEqual([VAN.marco, VAN.sai].sort());
  });

  it('CR 8-4-4-1: "up to 1" lets the player return nothing', () => {
    const g = game([G3.sweetpea]);
    cast(g);
    chooseNone(g);
    expect(count(g, 'p2', 'characters')).toBe(3);
  });

  it('only one Character is returned, to its owner’s hand', () => {
    const g = game([G3.sweetpea]);
    cast(g);
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(count(g, 'p2', 'characters')).toBe(2);
    expect(count(g, 'p2', 'hand')).toBe(1);
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('no opposing Character with cost 3 or less: the effect has no target and nothing changes', () => {
    const g = game([G3.sweetpea], G3.luffy, { characters: [VAN.hajrudin] });
    cast(g);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });
});
