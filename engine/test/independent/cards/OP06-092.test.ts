/**
 * OP06-092 Brook (Black Character, cost 6, 6000, no Counter, {Former Rumbar Pirates}).
 * Text: "[On Play] Choose one:
 *  - Trash up to 1 of your opponent's Characters with a cost of 4 or less.
 *  - Your opponent places 3 cards from their trash at the bottom of their deck in any order."
 * Q&A: can trash [Borsalino] (it cannot be K.O.'d, not trashed); a trashed Character's [On K.O.] does not
 * activate; with 2 or fewer cards in the trash the opponent places all of them.
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import {
  C,
  mine,
  zone,
  n,
  drive,
  pickMode,
  offeredIds,
  choose,
  kind,
  settleOrder,
} from './helpers-op06-ind-g4.ts';

const BROOK = 'OP06-092';
const play = (g: ReturnType<typeof mine>) =>
  act(g, { type: 'playCard', card: g.find('p1', 'hand', BROOK) });

describe('OP06-092 Brook: choose one of two [On Play] modes', () => {
  it('mode 1 offers only opposing Characters with cost 4 or less (not cost 5, not our own)', () => {
    const g = mine({ hand: [BROOK], characters: [C.c1] }, { characters: [C.c1, C.c4, C.c5] });
    play(g);
    pickMode(g, 'Trash up to 1');
    expect(offeredIds(g)).toEqual([C.c1, C.c4].sort());
  });

  it('mode 1: the chosen Character is trashed, the others stay', () => {
    const g = mine({ hand: [BROOK] }, { characters: [C.c4, C.c5] });
    play(g);
    pickMode(g, 'Trash up to 1');
    choose(g, [g.find('p2', 'characters', C.c4)]);
    drive(g, 'p1');
    expect(zone(g, 'p2', 'characters')).toEqual([C.c5]);
    expect(zone(g, 'p2', 'trash')).toEqual([C.c4]);
  });

  it('mode 1 "up to 1": may choose nobody', () => {
    const g = mine({ hand: [BROOK] }, { characters: [C.c4] });
    play(g);
    pickMode(g, 'Trash up to 1');
    choose(g, []);
    drive(g, 'p1');
    expect(zone(g, 'p2', 'characters')).toEqual([C.c4]);
  });

  it("Q&A: Borsalino (cannot be K.O.'d by effects) can still be trashed by this effect", () => {
    const g = mine({ hand: [BROOK] }, { characters: [C.borsalino] });
    play(g);
    pickMode(g, 'Trash up to 1');
    choose(g, [g.find('p2', 'characters', C.borsalino)]);
    drive(g, 'p1');
    expect(zone(g, 'p2', 'characters')).toEqual([]);
    expect(zone(g, 'p2', 'trash')).toEqual([C.borsalino]);
  });

  it("Q&A: a trashed Character's [On K.O.] does not activate (Taralan: no trashing from its deck)", () => {
    const g = mine(
      { hand: [BROOK] },
      { characters: [C.taralan], deck: [C.c1, C.c2, C.c3, C.c4, C.c5] },
    );
    play(g);
    pickMode(g, 'Trash up to 1');
    choose(g, [g.find('p2', 'characters', C.taralan)]);
    drive(g, 'p1');
    drive(g, 'p2');
    expect(zone(g, 'p2', 'trash')).toEqual([C.taralan]);
    expect(n(g, 'p2', 'deck')).toBe(5);
  });

  it('mode 2: the opponent places 3 cards from their trash at the bottom of their deck', () => {
    const g = mine({ hand: [BROOK] }, { trash: [C.c1, C.c2, C.c3, C.c4], deck: [C.c5, C.c6] });
    play(g);
    pickMode(g, 'places 3');
    expect(g.decider).toBe('p2');
    const chosen = [C.c1, C.c2, C.c3].map((c) => g.find('p2', 'trash', c));
    choose(g, chosen);
    settleOrder(g, 'p2');
    expect(n(g, 'p2', 'trash')).toBe(1);
    expect(zone(g, 'p2', 'trash')).toEqual([C.c4]);
    expect(zone(g, 'p2', 'deck')).toHaveLength(5);
    expect(zone(g, 'p2', 'deck').slice(0, 2)).toEqual([C.c5, C.c6]);
    expect(zone(g, 'p2', 'deck').slice(2).sort()).toEqual([C.c1, C.c2, C.c3].sort());
  });

  it('mode 2 leaves our own trash and the opposing Characters alone', () => {
    const g = mine(
      { hand: [BROOK], trash: [C.c1] },
      { trash: [C.c2, C.c3, C.c4], characters: [C.c4] },
    );
    play(g);
    pickMode(g, 'places 3');
    // exactly 3 cards in the trash: nothing to choose, only the order is asked
    settleOrder(g, 'p2');
    expect(zone(g, 'p1', 'trash')).toEqual([C.c1]);
    expect(zone(g, 'p2', 'characters')).toEqual([C.c4]);
  });

  it('Q&A: with 2 or fewer cards in their trash the opponent places all of them', () => {
    const g = mine({ hand: [BROOK] }, { trash: [C.c1, C.c2], deck: [C.c5] });
    play(g);
    pickMode(g, 'places 3');
    // the opponent may be asked to pick or not; finish whatever they owe
    for (let i = 0; i < 6 && g.decider === 'p2'; i++) {
      if (kind(g) === 'order') settleOrder(g, 'p2');
      else drive(g, 'p2');
    }
    expect(n(g, 'p2', 'trash')).toBe(0);
    expect(n(g, 'p2', 'deck')).toBe(3);
  });

  it('modes are exclusive: choosing mode 2 does not trash any Character', () => {
    const g = mine({ hand: [BROOK] }, { characters: [C.c1], trash: [C.c2, C.c3, C.c4] });
    play(g);
    pickMode(g, 'places 3');
    // exactly 3 cards in the trash: nothing to choose, only the order is asked
    settleOrder(g, 'p2');
    expect(zone(g, 'p2', 'characters')).toEqual([C.c1]);
  });
});
