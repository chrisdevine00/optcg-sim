/**
 * OP08-034 Wanda (Character, Green, cost 1, 2000, Counter +1000, {Minks}, Slash).
 *
 * Card text: "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 [Minks] type card other
 * than [Wanda] and add it to your hand. Then, place the rest at the bottom of your deck in any order."
 *
 * Rules: look at exactly the top 5; [Minks] type is an exact type match, any category; "other than
 * [Wanda]" is by name; "up to 1" may add none (CR 8-4-4-1); the rest go to the deck bottom.
 */
import { describe, expect, it } from 'vitest';
import type { CardId } from '@optcg/engine';
import {
  F,
  LD,
  V,
  chars,
  checkLook,
  deck,
  hand,
  kind,
  minus,
  mine,
  playCard,
  reachablePickSets,
  tail,
} from './helpers-op08-ind-g2.ts';

const WANDA = 'OP08-034';
const MINKS_EVENT = 'OP08-036'; // Electrical Luna, Green Event, type Minks
const BEPO = 'ST02-012'; // Heart Pirates / Minks

function start(top: CardId[], below: CardId[] = [V.tristan, ...Array(8).fill(F.blue)]) {
  const g = mine(LD.minks, { hand: [WANDA], deck: [...top, ...below] });
  playCard(g, WANDA);
  return g;
}

describe('OP08-034 Wanda: [On Play] look at 5, add up to 1 other {Minks} card, rest to the bottom', () => {
  it('offers exactly the {Minks} cards of the top 5; the pick goes to hand and the other 4 go to the bottom', () => {
    const top = [V.tristan, F.blue, V.bb, F.green, V.namule];
    const g = start(top);
    checkLook(g, { candidates: [V.tristan, V.bb], pick: [V.bb] });
    expect(hand(g)).toEqual([V.bb]);
    expect(deck(g)).toHaveLength(13);
    expect(deck(g)[0]).toBe(V.tristan);
    expect(tail(deck(g), 4)).toEqual(minus(top, [V.bb]).sort());
  });

  it('a card with several types counts if one of them is {Minks} (Bepo: Heart Pirates / Minks)', () => {
    const g = start([BEPO, F.blue, F.blue, F.blue, F.blue]);
    checkLook(g, { candidates: [BEPO], pick: [BEPO] });
    expect(hand(g)).toEqual([BEPO]);
  });

  it('any category: a {Minks} Event is a candidate', () => {
    const g = start([MINKS_EVENT, F.blue, F.blue, F.blue, F.blue]);
    checkLook(g, { candidates: [MINKS_EVENT], pick: [MINKS_EVENT] });
    expect(hand(g)).toEqual([MINKS_EVENT]);
  });

  it('"other than [Wanda]": another Wanda is not offered', () => {
    const g = start([WANDA, V.bb, F.blue, F.blue, F.blue]);
    checkLook(g, { candidates: [V.bb], pick: [] });
    expect(hand(g)).toEqual([]);
  });

  it('"up to 1": may add nothing; all 5 looked-at cards go to the bottom', () => {
    const top = [V.tristan, V.bb, F.blue, F.blue, F.blue];
    const g = start(top);
    checkLook(g, { candidates: [V.tristan, V.bb], pick: [] });
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(14);
    expect(tail(deck(g), 5)).toEqual([...top].sort());
  });

  it('adds at most one card even when several qualify', () => {
    const sets = reachablePickSets(start([V.tristan, V.bb, V.pekomsY, F.blue, F.blue]));
    expect(sets.has('')).toBe(true);
    for (const s of sets) expect(s.split('+').filter(Boolean).length).toBeLessThanOrEqual(1);
  });

  it('only the top 5 are looked at: a {Minks} card in 6th place is not offered', () => {
    const g = start(
      [F.blue, F.blue, F.blue, F.blue, F.blue],
      [V.tristan, ...Array(8).fill(F.blue)],
    );
    checkLook(g, { candidates: [], pick: [] });
    expect(hand(g)).toEqual([]);
    expect(deck(g)[0]).toBe(V.tristan);
  });

  it('non-{Minks} cards are never offered, whatever their name or cost', () => {
    const g = start([V.namule, V.jil, V.maria, F.blue, F.green]);
    checkLook(g, { candidates: [], pick: [] });
    expect(hand(g)).toEqual([]);
  });

  it('afterwards Wanda is on the field and the game is back at the Main Phase', () => {
    const g = start([V.tristan, F.blue, F.blue, F.blue, F.blue]);
    checkLook(g, { candidates: [V.tristan], pick: [V.tristan] });
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([WANDA]);
  });
});
