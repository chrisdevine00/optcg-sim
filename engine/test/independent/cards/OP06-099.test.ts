/**
 * OP06-099 Aisa (Yellow Character, cost 1, 0 power, Counter +2000, {Sky Island}).
 * Text: "[On Play] Look at up to 1 card from the top of your or your opponent's Life cards and place it at the top or
 * bottom of the Life cards."
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import { C, mine, zone, n, pickMode, optionLabels, kind } from './helpers-op06-ind-g4.ts';

const AISA = 'OP06-099';
const L1 = [C.c1, C.c2, C.c3, C.c4]; // our Life, top first
const L2 = [C.c5, C.c6, C.c7, C.c8]; // their Life, top first

function play() {
  const g = mine({ hand: [AISA], life: L1 }, { life: L2 });
  act(g, { type: 'playCard', card: g.find('p1', 'hand', AISA) });
  return g;
}

describe("OP06-099 Aisa: look at the top of your or the opponent's Life and put it back on top or at the bottom", () => {
  it('the choice is whose Life to look at: yours, the opponent\'s, or neither ("up to 1")', () => {
    const g = play();
    expect(kind(g)).toBe('choose');
    expect(optionLabels(g)).toHaveLength(3);
  });

  it('our own top card moved to the bottom: the order becomes 2,3,4,1', () => {
    const g = play();
    pickMode(g, 'Your Life');
    pickMode(g, 'bottom');
    expect(zone(g, 'p1', 'life')).toEqual([C.c2, C.c3, C.c4, C.c1]);
    expect(zone(g, 'p2', 'life')).toEqual(L2);
  });

  it('our own top card left on top: nothing changes', () => {
    const g = play();
    pickMode(g, 'Your Life');
    pickMode(g, 'top');
    expect(zone(g, 'p1', 'life')).toEqual(L1);
  });

  it("the opponent's top card moved to the bottom of THEIR Life", () => {
    const g = play();
    pickMode(g, 'opponent');
    pickMode(g, 'bottom');
    expect(zone(g, 'p2', 'life')).toEqual([C.c6, C.c7, C.c8, C.c5]);
    expect(zone(g, 'p1', 'life')).toEqual(L1);
  });

  it("the opponent's top card left on top: nothing changes", () => {
    const g = play();
    pickMode(g, 'opponent');
    pickMode(g, 'top');
    expect(zone(g, 'p2', 'life')).toEqual(L2);
  });

  it('"up to 1": may look at nothing, and then nothing moves', () => {
    const g = play();
    pickMode(g, 'not look');
    expect(zone(g, 'p1', 'life')).toEqual(L1);
    expect(zone(g, 'p2', 'life')).toEqual(L2);
    expect(kind(g)).toBe('main');
  });

  it('the number of Life cards never changes', () => {
    const g = play();
    pickMode(g, 'Your Life');
    pickMode(g, 'bottom');
    expect(n(g, 'p1', 'life')).toBe(4);
    expect(n(g, 'p2', 'life')).toBe(4);
  });
});
