/**
 * OP06-093 Perona (Black Character, cost 4, 5000, Counter +2000, {Thriller Bark Pirates}).
 * Text: "[On Play] If your opponent has 5 or more cards in their hand, choose one:
 *  - Your opponent trashes 1 card from their hand.
 *  - Give up to 1 of your opponent's Characters -3 cost during this turn."
 * Rules: the "If" gates the whole choice; "during this turn" ends in the End Phase; "up to" may be 0.
 */
import { describe, expect, it } from 'vitest';
import { act, endTurn } from '../helpers.ts';
import {
  C,
  mine,
  zone,
  n,
  pickMode,
  optionLabels,
  choose,
  kind,
  drive,
  offeredIds,
} from './helpers-op06-ind-g4.ts';

const PER = 'OP06-093';
const H5 = [C.c1, C.c2, C.c3, C.c4, C.c5];
const play = (g: ReturnType<typeof mine>) =>
  act(g, { type: 'playCard', card: g.find('p1', 'hand', PER) });

describe("OP06-093 Perona: with 5+ cards in the opponent's hand, trash 1 or give -3 cost", () => {
  it('opponent has 5 cards: the two modes are offered', () => {
    const g = mine({ hand: [PER] }, { hand: H5 });
    play(g);
    expect(kind(g)).toBe('choose');
    expect(optionLabels(g)).toHaveLength(2);
  });

  it('mode 1: the opponent trashes 1 card of their choice from their hand', () => {
    const g = mine({ hand: [PER] }, { hand: H5 });
    play(g);
    pickMode(g, 'trashes 1');
    expect(g.decider).toBe('p2');
    choose(g, [g.find('p2', 'hand', C.c3)]);
    expect(n(g, 'p2', 'hand')).toBe(4);
    expect(zone(g, 'p2', 'trash')).toEqual([C.c3]);
    expect(kind(g)).toBe('main');
  });

  it('opponent has only 4 cards: the whole effect does nothing (no mode is even asked)', () => {
    const g = mine({ hand: [PER] }, { hand: H5.slice(0, 4), characters: [C.c4] });
    play(g);
    expect(kind(g)).toBe('main');
    expect(n(g, 'p2', 'hand')).toBe(4);
    expect(n(g, 'p2', 'trash')).toBe(0);
    expect(g.card(g.find('p2', 'characters', C.c4)).cost).toBe(4);
  });

  it('opponent has 6 cards: still works (5 or MORE)', () => {
    const g = mine({ hand: [PER] }, { hand: [...H5, C.c6] });
    play(g);
    pickMode(g, 'trashes 1');
    choose(g, [g.find('p2', 'hand', C.c6)]);
    expect(n(g, 'p2', 'hand')).toBe(5);
  });

  it("OUR hand size is irrelevant: only the opponent's counts", () => {
    const g = mine({ hand: [PER, ...H5] }, { hand: [C.c1] });
    play(g);
    expect(kind(g)).toBe('main');
    expect(n(g, 'p2', 'hand')).toBe(1);
  });

  it('mode 2: the chosen opposing Character gets -3 cost this turn', () => {
    const g = mine({ hand: [PER] }, { hand: H5, characters: [C.c4, C.c5] });
    play(g);
    pickMode(g, 'cost');
    expect(offeredIds(g)).toEqual([C.c4, C.c5].sort());
    choose(g, [g.find('p2', 'characters', C.c5)]);
    expect(g.card(g.find('p2', 'characters', C.c5)).cost).toBe(2);
    expect(g.card(g.find('p2', 'characters', C.c4)).cost).toBe(4);
    expect(n(g, 'p2', 'hand')).toBe(5);
  });

  it('mode 2 never offers our own Characters, and "up to 1" may choose nobody', () => {
    const g = mine({ hand: [PER], characters: [C.c4] }, { hand: H5, characters: [C.c5] });
    play(g);
    pickMode(g, 'cost');
    expect(offeredIds(g)).toEqual([C.c5]);
    choose(g, []);
    expect(g.card(g.find('p2', 'characters', C.c5)).cost).toBe(5);
  });

  it('"during this turn": the cost is back to normal on the next turn', () => {
    const g = mine({ hand: [PER] }, { hand: H5, characters: [C.c5] });
    play(g);
    pickMode(g, 'cost');
    choose(g, [g.find('p2', 'characters', C.c5)]);
    endTurn(g);
    expect(g.card(g.find('p2', 'characters', C.c5)).cost).toBe(5);
  });

  it('mode 1 does not lower any cost, and mode 2 does not trash from the hand', () => {
    const a = mine({ hand: [PER] }, { hand: H5, characters: [C.c5] });
    play(a);
    pickMode(a, 'trashes 1');
    choose(a, [a.find('p2', 'hand', C.c1)]);
    expect(a.card(a.find('p2', 'characters', C.c5)).cost).toBe(5);
    drive(a, 'p1');
  });
});
