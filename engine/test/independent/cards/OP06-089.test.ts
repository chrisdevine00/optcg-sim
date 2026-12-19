/**
 * OP06-089 Taralan (Black Character, cost 2, 3000, {Thriller Bark Pirates}).
 * Text: "[On Play] / [On K.O.] Trash 3 cards from the top of your deck."
 * Rules: mandatory (no "may"); "your deck" is the owner's deck; a deck with fewer cards trashes what is there.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, noDefence } from '../helpers.ts';
import { C, mine, theirs, zone, n, drive } from './helpers-op06-ind-g4.ts';

const TAR = 'OP06-089';
const DECK = [C.c1, C.c2, C.c3, C.c4, C.c5, C.c6]; // top first

describe('OP06-089 Taralan: trash 3 from the top of your deck on play and on K.O.', () => {
  it('[On Play]: the top 3 cards go to the trash, the rest stay in order', () => {
    const g = mine({ hand: [TAR], deck: DECK });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', TAR) });
    drive(g, 'p1');
    expect(zone(g, 'p1', 'trash').sort()).toEqual([C.c1, C.c2, C.c3].sort());
    expect(zone(g, 'p1', 'deck')).toEqual([C.c4, C.c5, C.c6]);
  });

  it("[On Play] is mandatory and does not touch the opponent's deck", () => {
    const g = mine({ hand: [TAR], deck: DECK }, { deck: DECK });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', TAR) });
    drive(g, 'p1');
    expect(n(g, 'p2', 'deck')).toBe(6);
    expect(n(g, 'p2', 'trash')).toBe(0);
  });

  it('a deck of 2 cards: both are trashed (as many as possible), the game goes on', () => {
    const g = mine({ hand: [TAR], deck: [C.c1, C.c2] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', TAR) });
    drive(g, 'p1');
    expect(n(g, 'p1', 'deck')).toBe(0);
    expect(n(g, 'p1', 'trash')).toBe(2);
    expect(g.state).toBeDefined();
  });

  it('nothing happens just because it is on the field (no trigger without a play)', () => {
    const g = mine({ characters: [TAR], deck: DECK });
    expect(n(g, 'p1', 'deck')).toBe(6);
    expect(n(g, 'p1', 'trash')).toBe(0);
  });

  it("[On K.O.]: K.O.'d in battle, its owner trashes 3 from the top of their deck", () => {
    const g = theirs(
      { characters: [{ card: TAR, rested: true }], deck: DECK },
      { characters: [C.c4] },
    );
    attack(g, g.find('p2', 'characters', C.c4), g.find('p1', 'characters', TAR));
    noDefence(g);
    drive(g, 'p1');
    expect(zone(g, 'p1', 'characters')).toEqual([]);
    expect(zone(g, 'p1', 'trash')).toContain(TAR);
    expect(n(g, 'p1', 'trash')).toBe(4); // Taralan + 3 cards
    expect(n(g, 'p1', 'deck')).toBe(3);
  });

  it("[On K.O.] on the opponent's Taralan: THEIR deck is trashed, not ours", () => {
    const g = mine(
      { characters: [C.c4], deck: DECK },
      { characters: [{ card: TAR, rested: true }], deck: DECK },
    );
    attack(g, g.find('p1', 'characters', C.c4), g.find('p2', 'characters', TAR));
    noDefence(g);
    drive(g, 'p2');
    expect(n(g, 'p2', 'deck')).toBe(3);
    expect(n(g, 'p1', 'deck')).toBe(6);
  });

  it('[On K.O.] does not fire when it merely attacks and survives', () => {
    const g = mine({ characters: [TAR], deck: DECK });
    attack(g, g.find('p1', 'characters', TAR), g.leader('p2'));
    noDefence(g);
    expect(zone(g, 'p1', 'characters')).toEqual([TAR]);
    expect(n(g, 'p1', 'deck')).toBe(6);
    expect(n(g, 'p1', 'trash')).toBe(0);
  });
});
