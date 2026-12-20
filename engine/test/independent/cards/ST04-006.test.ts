/**
 * ST04-006 Sasaki (Character, Purple, cost 3, 4000, Counter +1000, {Animal Kingdom Pirates}).
 * "[On Play] DON!! −1: Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  decline,
  deck,
  donOf,
  FILM,
  hand,
  kind,
  NF,
  payCost,
  playFromHand,
  pos,
  VN,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST04-006';
const DECK = [FILM.p4000, NF.p5000, NF.p5000];

describe('ST04-006 Sasaki', () => {
  it('pays DON!! −1 and draws exactly 1 card', () => {
    const g = pos({ hand: [U], deck: DECK });
    playFromHand(g, U);
    payCost(g, 1);
    expect(hand(g)).toEqual([FILM.p4000]);
    expect(deck(g)).toHaveLength(2);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 1, active: 6, rested: 3 });
  });

  it('the DON!! cost may be declined: no draw, no DON!! returned', () => {
    const g = pos({ hand: [U], deck: DECK });
    playFromHand(g, U);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(3);
    expect(donOf(g, 'p1').deck).toBe(0);
  });

  it('DON!! −1 may return a rested DON!!', () => {
    const g = pos({ hand: [U], deck: DECK });
    playFromHand(g, U);
    payCost(g, 1, 'costRested');
    expect(donOf(g, 'p1')).toMatchObject({ deck: 1, active: 7, rested: 2 });
    expect(hand(g)).toEqual([FILM.p4000]);
  });

  it('DON!! −1 may return a DON!! given to a Character', () => {
    const g = pos({
      hand: [U],
      deck: DECK,
      characters: [{ card: VN.c1, don: 1 }],
      costArea: { active: 9, rested: 0 },
    });
    const holder = at(g, 'p1', 'characters', VN.c1);
    playFromHand(g, U);
    payCost(g, 1, 'given', holder);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 1, given: 0 });
    expect(hand(g)).toEqual([FILM.p4000]);
  });

  it('has no effect other than [On Play]: nothing is asked for a Character already on the field', () => {
    const g = pos({ characters: [U], deck: DECK });
    expect(kind(g)).toBe('main');
    expect(hand(g)).toEqual([]);
  });
});
