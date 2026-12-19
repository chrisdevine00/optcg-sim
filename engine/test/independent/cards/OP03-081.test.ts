/**
 * OP03-081 Kalifa (Black Character, cost 4, 4000, Counter +2000, {CP9}).
 * "[On Play] Draw 2 cards and trash 2 cards from your hand. Then, give up to 1 of your opponent's
 * Characters −2 cost during this turn."
 * Scenery: top of deck Nero, Jerry; red vanillas for hand and the opponent.
 */
import { describe, expect, it } from 'vitest';
import { endTurn, play } from '../helpers.ts';
import {
  deck,
  drive,
  hand,
  kind,
  mine,
  reachablePickSets,
  SC3,
  sorted,
  trash,
  V,
} from './helpers-op03-ind-g4.ts';

const KALIFA = 'OP03-081';

function game(handExtra: string[] = [V.c1, V.c2], p2chars: string[] = [V.c5]) {
  const g = mine(
    { hand: [KALIFA, ...handExtra], deck: [SC3.nero3, SC3.jerry2, ...Array(13).fill(V.gordon)] },
    { characters: p2chars },
  );
  play(g, g.find('p1', 'hand', KALIFA));
  return g;
}
const costOf = (g: ReturnType<typeof game>, id: string) =>
  g.card(g.find('p2', 'characters', id)).cost;

describe('OP03-081 Kalifa: [On Play] draw 2, trash 2 from hand, then −2 cost to up to 1 opposing Character', () => {
  it('draws 2 cards from the top of the deck', () => {
    const g = game();
    expect(deck(g).slice(0, 0)).toEqual([]);
    expect(kind(g)).toBe('choose');
    expect(hand(g)).toEqual(expect.arrayContaining([SC3.nero3, SC3.jerry2]));
    expect(hand(g)).toHaveLength(4);
  });

  it('then trashes 2 cards from the hand: the hand ends at 2 cards', () => {
    const g = game();
    drive(g, 'p1');
    expect(hand(g)).toHaveLength(2);
    expect(trash(g)).toHaveLength(2);
  });

  it('the cards to trash are chosen from the whole hand, drawn cards included', () => {
    const g = game();
    const pairs = [...reachablePickSets(g)].filter((k) => k.split('+').length === 2);
    const seen = new Set(pairs.flatMap((k) => k.split('+')));
    expect(seen).toEqual(new Set([V.c1, V.c2, SC3.nero3, SC3.jerry2]));
    expect(pairs).toHaveLength(6);
  });

  it('trashing the 2 freshly drawn cards is allowed', () => {
    const g = game();
    drive(g, 'p1', { want: [g.find('p1', 'hand', SC3.nero3), g.find('p1', 'hand', SC3.jerry2)] });
    expect(sorted(trash(g))).toEqual(sorted([SC3.nero3, SC3.jerry2]));
    expect(sorted(hand(g))).toEqual(sorted([V.c1, V.c2]));
  });

  it('gives the chosen opposing Character −2 cost (5 -> 3)', () => {
    const g = game();
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    expect(costOf(g, V.c5)).toBe(3);
  });

  it('"during this turn": the cost is back to 5 on the opponent’s turn', () => {
    const g = game();
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    endTurn(g);
    expect(costOf(g, V.c5)).toBe(5);
  });

  it('"up to 1": may choose no target', () => {
    const g = game();
    drive(g, 'p1');
    expect(costOf(g, V.c5)).toBe(5);
  });

  it('only 1 Character gets −2 cost', () => {
    const g = game([V.c1, V.c2], [V.c5, V.c6]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5), g.find('p2', 'characters', V.c6)] });
    const lowered = [V.c5, V.c6].filter((c, i) => (costOf(g, c) ?? 0) < 5 + i).length;
    expect(lowered).toBe(1);
  });

  it('the trash is not optional: both cards are trashed even if the hand is only the 2 drawn cards', () => {
    const g = game([]);
    drive(g, 'p1');
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toHaveLength(2);
  });
});
