/**
 * OP08-015 Dr.Kureha (Character, Red, cost 1, 2000, Counter +1000, {Drum Kingdom}, Wisdom).
 *
 * Card text: "[On Play] Look at 4 cards from the top of your deck; reveal up to 1 [Tony Tony.Chopper] or
 * [Drum Kingdom] type card other than [Dr.Kureha] and add it to your hand. Then, place the rest at the
 * bottom of your deck in any order."
 *
 * Rules: [Tony Tony.Chopper] is an exact card name (CR 2-1-2), [Drum Kingdom] type is a type, so the
 * candidates are cards named Tony Tony.Chopper OR of type Drum Kingdom, in any category; "other than
 * [Dr.Kureha]" is by name; "up to 1" may add none (CR 8-4-4-1); the rest go to the deck bottom.
 */
import { describe, expect, it } from 'vitest';
import type { CardId } from '@optcg/engine';
import {
  F,
  LD,
  V,
  checkLook,
  deck,
  hand,
  kind,
  minus,
  mine,
  playCard,
  reachablePickSets,
  tail,
  chars,
} from './helpers-op08-ind-g2.ts';

const KUREHA = 'OP08-015';
const KINGDOM_STAGE = 'OP08-020'; // Red Stage, type Drum Kingdom
const KINGDOM_EVENT = 'OP08-017'; // Red Event, type Drum Kingdom

function start(top: CardId[], below: CardId[] = [V.maria, ...Array(8).fill(F.blue)]) {
  const g = mine(LD.chopper, { hand: [KUREHA], deck: [...top, ...below] });
  playCard(g, KUREHA);
  return g;
}

describe('OP08-015 Dr.Kureha: [On Play] look at 4, add up to 1 [Tony Tony.Chopper] / Drum Kingdom card, rest to the bottom', () => {
  it('offers the Chopper-named card and the Drum Kingdom card; the pick goes to hand, the other 3 go to the bottom', () => {
    const top = [V.chopper, F.blue, V.maria, V.namule];
    const g = start(top);
    checkLook(g, { candidates: [V.chopper, V.maria], pick: [V.maria] });
    expect(hand(g)).toEqual([V.maria]);
    expect(deck(g)).toHaveLength(12);
    expect(deck(g)[0]).toBe(V.maria); // the deck card that was 5th, untouched
    expect(tail(deck(g), 3)).toEqual(minus(top, [V.maria]).sort());
  });

  it('a card is a candidate by NAME ([Tony Tony.Chopper]) even without the Drum Kingdom type', () => {
    const g = start([V.chopper, F.blue, F.blue, F.blue]);
    checkLook(g, { candidates: [V.chopper], pick: [V.chopper] });
    expect(hand(g)).toEqual([V.chopper]);
  });

  it('a Drum Kingdom type card of any category is a candidate (Stage, Event)', () => {
    const g = start([KINGDOM_STAGE, KINGDOM_EVENT, F.blue, F.blue]);
    checkLook(g, { candidates: [KINGDOM_STAGE, KINGDOM_EVENT], pick: [KINGDOM_EVENT] });
    expect(hand(g)).toEqual([KINGDOM_EVENT]);
  });

  it('"other than [Dr.Kureha]": another copy of Dr.Kureha is not offered', () => {
    const g = start([KUREHA, V.maria, F.blue, F.blue]);
    checkLook(g, { candidates: [V.maria], pick: [] });
    expect(hand(g)).toEqual([]);
  });

  it('"up to 1": may add nothing; all 4 looked-at cards go to the bottom', () => {
    const top = [V.chopper, V.maria, F.blue, F.blue];
    const g = start(top);
    checkLook(g, { candidates: [V.chopper, V.maria], pick: [] });
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(13);
    expect(tail(deck(g), 4)).toEqual([...top].sort());
  });

  it('adds at most one card even when two qualify', () => {
    const sets = reachablePickSets(start([V.chopper, V.maria, F.blue, F.blue]));
    expect(sets.has('')).toBe(true);
    expect(sets.has(V.chopper)).toBe(true);
    expect(sets.has(V.maria)).toBe(true);
    for (const s of sets) expect(s.split('+').filter(Boolean).length).toBeLessThanOrEqual(1);
  });

  it('only the top 4 are looked at: a qualifying card in 5th place is not offered', () => {
    const g = start([F.blue, F.blue, F.blue, F.blue], [V.maria, ...Array(8).fill(F.blue)]);
    checkLook(g, { candidates: [], pick: [] });
    expect(hand(g)).toEqual([]);
    expect(deck(g)[0]).toBe(V.maria);
  });

  it('non-qualifying cards (not Chopper-named, not Drum Kingdom) are never offered', () => {
    const g = start([V.namule, V.jil, F.blue, F.green]);
    checkLook(g, { candidates: [], pick: [] });
    expect(hand(g)).toEqual([]);
  });

  it('afterwards Dr.Kureha is on the field and the game is back at the Main Phase', () => {
    const g = start([V.chopper, F.blue, F.blue, F.blue]);
    checkLook(g, { candidates: [V.chopper], pick: [V.chopper] });
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([KUREHA]);
  });
});
