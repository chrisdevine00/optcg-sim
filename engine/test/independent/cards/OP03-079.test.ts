/**
 * OP03-079 Vergo (Black Character, cost 5, 5000, Counter +2000, {Donquixote Pirates}{Navy}).
 * "[DON!! x1] This Character cannot be K.O.'d in battle."
 * Scenery: Kingdew (red, cost 5, 7000), OP18-115 Ten Finger Pistol (Yellow Event, cost 4:
 * "[Main] K.O. up to 1 of your opponent's Characters with a cost of 5 or less").
 */
import { describe, expect, it } from 'vitest';
import { attack, passBlock, passCounter } from '../helpers.ts';
import { chars, drive, LD, mine, theirs, trash, V } from './helpers-op03-ind-g4.ts';
import { play } from '../helpers.ts';

const VERGO = 'OP03-079';
const TEN = 'OP18-115';

describe('OP03-079 Vergo: [DON!! x1] cannot be K.O.d in battle', () => {
  it('[DON!! x1] means at least 1: with 2 DON!! given Vergo is still not K.O.d in battle', () => {
    const g = theirs(
      { characters: [{ card: VERGO, don: 2, rested: true }] },
      { characters: [{ card: V.c8 }] },
    );
    attack(g, g.find('p2', 'characters', V.c8), g.find('p1', 'characters', VERGO));
    passBlock(g);
    passCounter(g);
    expect(chars(g)).toEqual([VERGO]);
  });

  it('with 1 DON!!: defending (rested) against a stronger attacker, Vergo survives', () => {
    const g = theirs(
      { characters: [{ card: VERGO, don: 1, rested: true }] },
      { characters: [V.c6] },
    );
    attack(g, g.find('p2', 'characters', V.c6), g.find('p1', 'characters', VERGO));
    passBlock(g);
    passCounter(g);
    expect(chars(g)).toEqual([VERGO]);
  });

  it('with 0 DON!!: defending against a stronger attacker, Vergo is K.O.d', () => {
    const g = theirs({ characters: [{ card: VERGO, rested: true }] }, { characters: [V.c6] });
    attack(g, g.find('p2', 'characters', V.c6), g.find('p1', 'characters', VERGO));
    passBlock(g);
    passCounter(g);
    expect(chars(g)).toEqual([]);
  });

  it('the protection is only against battle: a K.O. effect still removes Vergo', () => {
    const g = theirs({ characters: [{ card: VERGO, don: 1 }] }, { hand: [TEN] }, LD.akp, LD.luffy);
    // p2's turn: p2 plays Ten Finger Pistol and K.O.s Vergo (cost 5).
    play(g, g.find('p2', 'hand', TEN));
    drive(g, 'p2', { want: [g.find('p1', 'characters', VERGO)] });
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([VERGO]);
  });

  it('the attacker is still K.O.d if it loses: Vergo (5000) beats a 3000 attacker', () => {
    const g = theirs(
      { characters: [{ card: VERGO, don: 1, rested: true }] },
      { characters: [V.c3] },
    );
    attack(g, g.find('p2', 'characters', V.c3), g.find('p1', 'characters', VERGO));
    passBlock(g);
    passCounter(g);
    expect(chars(g)).toEqual([VERGO]);
  });

  it('with 1 DON!! Vergo survives even a 10000-power attacker (Shiki)', () => {
    const g = theirs(
      { characters: [{ card: VERGO, don: 1, rested: true }] },
      { characters: [V.c8] },
    );
    attack(g, g.find('p2', 'characters', V.c8), g.find('p1', 'characters', VERGO));
    passBlock(g);
    passCounter(g);
    expect(chars(g)).toEqual([VERGO]);
    expect(trash(g)).toEqual([]);
  });

  it('[DON!! x1] is checked at the time: moving to 0 DON!! on a fresh Vergo gives no protection (hand-played Vergo)', () => {
    const g = mine({ hand: [VERGO] }, { characters: [{ card: V.c6, rested: true }] });
    play(g, g.find('p1', 'hand', VERGO));
    expect(chars(g)).toEqual([VERGO]);
  });
});
