/**
 * OP06-091 Victoria Cindry (Black Character, cost 1, 2000, Counter +2000, {Thriller Bark Pirates}).
 * Text: "[On Play] If your Leader has the [Thriller Bark Pirates] type, trash 5 cards from the top of your deck."
 * Rules: "If" is checked when the effect resolves; "your Leader" is the owner's Leader; mandatory.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, noDefence } from '../helpers.ts';
import { C, LD, mine, theirs, zone, n, drive } from './helpers-op06-ind-g4.ts';

const CIN = 'OP06-091';
const DECK = [C.c1, C.c2, C.c3, C.c4, C.c5, C.c6, C.c7]; // top first

function play(g: ReturnType<typeof mine>) {
  act(g, { type: 'playCard', card: g.find('p1', 'hand', CIN) });
  drive(g, 'p1');
}

describe('OP06-091 Victoria Cindry: with a {Thriller Bark Pirates} Leader, trash 5 from the top of your deck', () => {
  it('TBP Leader: the top 5 cards are trashed', () => {
    const g = mine({ hand: [CIN], deck: DECK }, {}, LD.tbp);
    play(g);
    expect(zone(g, 'p1', 'trash').sort()).toEqual([C.c1, C.c2, C.c3, C.c4, C.c5].sort());
    expect(zone(g, 'p1', 'deck')).toEqual([C.c6, C.c7]);
  });

  it('Leader with another type: nothing is trashed', () => {
    const g = mine({ hand: [CIN], deck: DECK }, {}, LD.neutral);
    play(g);
    expect(n(g, 'p1', 'trash')).toBe(0);
    expect(n(g, 'p1', 'deck')).toBe(7);
  });

  it('a Leader with TBP as one of several types counts (Gecko Moria OP06-080: Seven Warlords / TBP)', () => {
    const g = mine({ hand: [CIN], deck: DECK }, {}, 'OP06-080');
    play(g);
    expect(n(g, 'p1', 'trash')).toBe(5);
  });

  it('a TBP Character on the field is not enough: it must be the Leader', () => {
    const g = mine({ hand: [CIN], characters: [C.lola], deck: DECK }, {}, LD.neutral);
    play(g);
    expect(n(g, 'p1', 'trash')).toBe(0);
  });

  it('only the opponent has a TBP Leader: no effect for us, and their deck is untouched', () => {
    const g = mine({ hand: [CIN], deck: DECK }, { deck: DECK }, LD.neutral, LD.tbp);
    play(g);
    expect(n(g, 'p1', 'trash')).toBe(0);
    expect(n(g, 'p2', 'deck')).toBe(7);
    expect(n(g, 'p2', 'trash')).toBe(0);
  });

  it('a deck of 3 cards: all 3 are trashed (as many as possible)', () => {
    const g = mine({ hand: [CIN], deck: [C.c1, C.c2, C.c3] }, {}, LD.tbp);
    play(g);
    expect(n(g, 'p1', 'deck')).toBe(0);
    expect(n(g, 'p1', 'trash')).toBe(3);
  });

  it('[On Play] only: when it is on the field already, nothing is trashed; it is not an [On K.O.]', () => {
    const g = theirs(
      { characters: [{ card: CIN, rested: true }], deck: DECK },
      { characters: [C.c4] },
      LD.tbp,
    );
    attack(g, g.find('p2', 'characters', C.c4), g.find('p1', 'characters', CIN));
    noDefence(g);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
    expect(n(g, 'p1', 'deck')).toBe(7);
    expect(zone(g, 'p1', 'trash')).toEqual([CIN]);
  });

  it('the Leader is checked at resolution: the card itself still ends up on the field', () => {
    const g = mine({ hand: [CIN], deck: DECK }, {}, LD.tbp);
    play(g);
    expect(zone(g, 'p1', 'characters')).toEqual([CIN]);
  });
});
