/**
 * OP07-070 Big Bun (Character, Purple, cost 6, 7000, Counter 1000, types Fish-Man / Giant / Foxy
 * Pirates).
 *
 * Card text: "[On Play] If the number of DON!! cards on your field is equal to or less than the number on
 * your opponent's field, play up to 1 [Foxy Pirates] type card with a cost of 4 or less from your
 * hand."
 *
 * Rules: playing by an effect pays no cost; the card enters active. The condition counts the cost
 * area (active and rested, Big Bun's own cost is rested but still on the field) plus given DON!!.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  count,
  donOf,
  myTurn,
  PURPLE,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(hand: string[], myDon = 6, oppDon = 6, p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(G3.foxyLeader, PURPLE, {
      hand: [C.bigBun, ...hand],
      costArea: { active: myDon, rested: 0 },
      ...p1,
    }),
    side(G3.luffy, RED, { costArea: { active: oppDon, rested: 0 } }),
  );
}

const cast = (g: ReturnType<typeof game>) => play(g, g.find('p1', 'hand', C.bigBun));

describe('OP07-070 Big Bun: [On Play] if my DON!! <= opponent’s, play a Foxy Pirates cost <=4 from hand', () => {
  it('happy path (6 vs 6): Komei (Foxy Pirates, cost 4) is played from hand, active, without paying', () => {
    const g = game([G3.komei]);
    cast(g);
    choose(g, [g.find('p1', 'hand', G3.komei)]);
    const k = g.find('p1', 'characters', G3.komei);
    expect(g.card(k).rested).toBe(false);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 6 });
  });

  it('target filter: cost 5 Foxy (Hamburg) and non-Foxy cards are not offered', () => {
    const g = game([G3.komei, C.hamburg, VAN.mohji, C.pickles]);
    cast(g);
    expect(choiceCards(g)).toEqual([G3.komei, C.pickles].sort());
  });

  it('fewer DON!! than the opponent (6 vs 8) also works', () => {
    const g = game([G3.komei], 6, 8);
    cast(g);
    choose(g, [g.find('p1', 'hand', G3.komei)]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.bigBun, G3.komei].sort());
  });

  it('more DON!! than the opponent (6 vs 5): nothing is played', () => {
    const g = game([G3.komei], 6, 5);
    cast(g);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([G3.komei]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.bigBun]);
  });

  it('given DON!! counts: 6 in the cost area + 1 given = 7 vs 6 fails', () => {
    const g = game([G3.komei], 6, 6, { characters: [{ card: VAN.sai, don: 1 }] });
    // 10 DON!! total: 6 area + 1 given leaves 3 in the deck.
    cast(g);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([G3.komei]);
  });

  it('CR 8-4-4-1: "up to 1": choosing none plays nothing', () => {
    const g = game([G3.komei]);
    cast(g);
    chooseNone(g);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([G3.komei]);
  });

  it('"up to 1": with two eligible cards only one is played', () => {
    const g = game([G3.komei, C.pickles]);
    cast(g);
    choose(g, [g.find('p1', 'hand', C.pickles)]);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.bigBun, C.pickles].sort());
  });

  it('from hand only: a Foxy Pirates card in the deck is not played', () => {
    const g = game([], 6, 6, { deck: [G3.komei, ...Array.from({ length: 12 }, () => PURPLE)] });
    cast(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.bigBun]);
    expect(count(g, 'p1', 'deck')).toBe(13);
  });
});
