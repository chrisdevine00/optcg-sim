/** OP04-105 Charlotte Amande. */
import { describe, expect, it } from 'vitest';
import { hand, pick, trash, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP04-105';
const TRIG = 'OP04-113'; // has a [Trigger]
const start = (p1: object = {}) =>
  mk({ characters: [ID], hand: [TRIG, V.c1], ...p1 }, { characters: [V.c1, V.c2, V.c3] });

describe('OP04-105 Charlotte Amande', () => {
  it('trashes a card with a [Trigger] from the hand: rests an opposing Character with cost 2 or less', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'hand', TRIG)]);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
    expect(trash(g, 'p1')).toEqual([TRIG]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('[Once Per Turn]', () => {
    const g = start({ hand: [TRIG, TRIG] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'hand', TRIG)]);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('not offered with no card that has a [Trigger] in hand', () => {
    const g = start({ hand: [V.c1, V.c2] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
