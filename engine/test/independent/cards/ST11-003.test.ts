/**
 * ST11-003 Backlight (Event, Green, cost 2, {FILM}/{Music}).
 * "[Main] If your Leader is [Uta], choose one:
 *  - Rest up to 1 of your opponent's Characters with a cost of 5 or less.
 *  - K.O. up to 1 of your opponent's rested Characters with a cost of 5 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  choices,
  don,
  kind,
  modeLabels,
  pickMode,
  playFromHand,
  pos,
  ST10,
  trash,
  VN,
} from './helpers-st10-14-ind-g1.ts';

const U = 'ST11-003';
const REST = /^Rest/;
const KO = /K\.O\./;
const rested = (card: string) => ({ card, rested: true });
const isRested = (g: ReturnType<typeof pos>, card: string, nth = 0) =>
  g.zone('p2', 'characters').filter((c) => c.card === card)[nth]!.rested;

const game = (p2chars: (string | { card: string; rested: boolean })[], leader: string = ST10.uta) =>
  pos({ leader, hand: [U] }, { characters: p2chars });

describe('ST11-003 Backlight', () => {
  it('with Uta as my Leader: offers the two modes and costs 2 DON!!', () => {
    const g = game([VN.c3]);
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    expect(modeLabels(g)).toHaveLength(2);
    expect(don(g, 'p1').rested).toBe(2);
    expect(trash(g)).toEqual([U]);
  });

  it('mode 1: rests an opponent Character with cost 5 (the boundary)', () => {
    const g = game([VN.c5, VN.c3]);
    playFromHand(g, U);
    pickMode(g, REST);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(isRested(g, VN.c5)).toBe(true);
    expect(isRested(g, VN.c3)).toBe(false);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('mode 1: does not offer a Character with cost 6', () => {
    const g = game([VN.c6, VN.c3]);
    playFromHand(g, U);
    pickMode(g, REST);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c3)]);
  });

  it('mode 1: "up to 1": may rest nothing', () => {
    const g = game([VN.c3]);
    playFromHand(g, U);
    pickMode(g, REST);
    chooseNone(g);
    expect(isRested(g, VN.c3)).toBe(false);
  });

  it('mode 2: K.O.s a rested Character with cost 5 (the boundary)', () => {
    const g = game([rested(VN.c5), VN.c3]);
    playFromHand(g, U);
    pickMode(g, KO);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g, 'p2')).toEqual([VN.c5]);
  });

  it('mode 2: does not offer an active Character, nor a rested one with cost 6', () => {
    const g = game([VN.c3, rested(VN.c6), rested(VN.c2)]);
    playFromHand(g, U);
    pickMode(g, KO);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c2)]);
  });

  it('mode 2: "up to 1": may K.O. nothing', () => {
    const g = game([rested(VN.c3)]);
    playFromHand(g, U);
    pickMode(g, KO);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('only one mode is applied: the rest mode does not also K.O. a rested Character', () => {
    const g = game([rested(VN.c3), VN.c2]);
    playFromHand(g, U);
    pickMode(g, REST);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('if my Leader is not [Uta]: the Event may be played but nothing happens', () => {
    const g = game([VN.c3], ST10.law);
    playFromHand(g, U);
    expect(atMain(g, 'p1')).toBe(true);
    expect(isRested(g, VN.c3)).toBe(false);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g)).toEqual([U]);
  });

  it('if my Leader is not [Uta] no K.O. mode is offered even with a rested target', () => {
    const g = game([rested(VN.c3)], ST10.law);
    playFromHand(g, U);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });
});
