/**
 * OP07-052 Boa Marigold (Character, Blue, cost 5, 6000, Counter 1000, type Kuja Pirates).
 *
 * Card text: "[On Play] If you have 2 or more [Amazon Lily] or [Kuja Pirates] type Characters on your
 * field, place up to 1 Character with a cost of 2 or less at the bottom of the owner's deck."
 *
 * Rules: the target is "up to 1 Character" with no owner restriction, so both sides' Characters are
 * candidates; it goes to the bottom of its owner's deck. Marigold counts herself toward the 2.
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

function game(characters: string[], p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(G3.luffy, BLUE, { hand: [C.marigold], costArea: { active: 5, rested: 0 }, characters }),
    side(G3.luffy, RED, { characters: [VAN.sai, VAN.marco], ...p2 }),
  );
}

const cast = (g: ReturnType<typeof game>) => play(g, g.find('p1', 'hand', C.marigold));

describe('OP07-052 Boa Marigold: [On Play] with 2+ Amazon Lily / Kuja Pirates Characters, bottom-deck a cost <=2 Character', () => {
  it('happy path: an opposing cost-2 Character goes to the bottom of its owner’s deck', () => {
    const g = game([G3.sweetpea]);
    cast(g);
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    const deck = g.zone('p2', 'deck');
    expect(deck).toHaveLength(16);
    expect(deck[deck.length - 1]!.card).toBe(VAN.sai);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.marco]);
  });

  it('target filter: only Characters of cost 2 or less; cost 3 (Marco) is not offered', () => {
    const g = game([G3.sweetpea]);
    cast(g);
    expect(choiceCards(g)).toEqual([VAN.sai]);
  });

  it('"Character" has no owner restriction: p1’s own cost-2 Character is also a candidate and goes to p1’s deck', () => {
    const g = game([G3.sweetpea, G3.jinbe]);
    cast(g);
    expect(choiceCards(g)).toEqual([G3.jinbe, VAN.sai].sort());
    choose(g, [g.find('p1', 'characters', G3.jinbe)]);
    const deck = g.zone('p1', 'deck');
    expect(deck[deck.length - 1]!.card).toBe(G3.jinbe);
    expect(deck).toHaveLength(16);
  });

  it('with only Marigold matching (1 Character): nothing happens', () => {
    const g = game([VAN.mohji]);
    cast(g);
    expect(count(g, 'p2', 'characters')).toBe(2);
    expect(count(g, 'p2', 'deck')).toBe(15);
  });

  it('a Kuja Pirates Leader does not count as a Character', () => {
    const k = myTurn(
      side(G3.kujaLeader, BLUE, { hand: [C.marigold], costArea: { active: 5, rested: 0 } }),
      side(G3.luffy, RED, { characters: [VAN.sai] }),
    );
    play(k, k.find('p1', 'hand', C.marigold));
    expect(count(k, 'p2', 'characters')).toBe(1);
  });

  it('Marigold counts herself: one other Kuja Pirates Character is enough', () => {
    const g = game([G3.hancockKuja6]);
    cast(g);
    expect(choiceCards(g)).toEqual([VAN.sai]);
  });

  it('CR 8-4-4-1: "up to 1" lets the player choose none', () => {
    const g = game([G3.sweetpea]);
    cast(g);
    chooseNone(g);
    expect(count(g, 'p2', 'characters')).toBe(2);
  });

  it('the placed Character does not go to hand or trash', () => {
    const g = game([G3.sweetpea]);
    cast(g);
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(count(g, 'p2', 'hand')).toBe(0);
    expect(count(g, 'p2', 'trash')).toBe(0);
  });
});
