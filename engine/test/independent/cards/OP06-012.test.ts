/**
 * OP06-012 Bear.King (Red Character, cost 5, 6000, Counter +1000, {FILM}/{Trump Pirates}).
 * "If your opponent has a Leader or Character with a base power of 6000 or more, this Character
 * cannot be K.O.'d in battle."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  chars,
  endBattle,
  kind,
  LEADER,
  lightning,
  NF,
  pos,
  trash,
} from './helpers-op06-ind-g1.ts';

const BEAR = 'OP06-012';

/** p2 attacks my rested Bear.King with `attacker`; p1 has no blocker and no counter. */
function attacked(p1chars: unknown[], p2: Parameters<typeof pos>[1]) {
  const g = pos({ characters: p1chars as string[] }, p2, 'p2');
  const attacker = at(g, 'p2', 'characters', NF.p8000);
  attack(g, attacker, at(g, 'p1', 'characters', BEAR));
  endBattle(g);
  return g;
}

describe('OP06-012 Bear.King', () => {
  it('opposing Leader with 6000 base power (Newgate): not K.O.\'d in battle by an 8000 attacker', () => {
    const g = attacked([{ card: BEAR, rested: true }], {
      leader: LEADER.newgate,
      characters: [NF.p8000],
    });
    expect(chars(g)).toEqual([BEAR]);
    expect(trash(g)).toEqual([]);
  });

  it('opposing Character with 6000+ base power (the attacker itself, 8000): not K.O.\'d in battle', () => {
    const g = attacked([{ card: BEAR, rested: true }], { characters: [NF.p8000] });
    expect(chars(g)).toEqual([BEAR]);
  });

  it('no opposing Leader or Character with 6000+ base power: it is K.O.\'d in battle as usual', () => {
    // The attacker is a 5000 base Character with 3 DON!! (8000 power): base power is below 6000.
    const g = pos(
      { characters: [{ card: BEAR, rested: true }] },
      { characters: [{ card: NF.p5000, don: 3 }] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', NF.p5000), at(g, 'p1', 'characters', BEAR));
    endBattle(g);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([BEAR]);
  });

  it('boundary: a base power of exactly 6000 on the opposing side counts', () => {
    const g = pos(
      { characters: [{ card: BEAR, rested: true }] },
      { characters: [{ card: NF.p6000, don: 3 }, NF.p5000] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', NF.p6000), at(g, 'p1', 'characters', BEAR));
    endBattle(g);
    expect(chars(g)).toEqual([BEAR]);
  });

  it('only BASE power counts: a 5000 Character raised to 9000 by DON!! does not switch it on', () => {
    const g = pos(
      { characters: [{ card: BEAR, rested: true }] },
      { characters: [{ card: NF.p5000, don: 4 }] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', NF.p5000), at(g, 'p1', 'characters', BEAR));
    endBattle(g);
    expect(trash(g)).toEqual([BEAR]);
  });

  it('my own 6000+ Characters do not count, only the opponent\'s', () => {
    const g = pos(
      { characters: [{ card: BEAR, rested: true }, NF.p8000] },
      { characters: [{ card: NF.p5000, don: 3 }] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', NF.p5000), at(g, 'p1', 'characters', BEAR));
    endBattle(g);
    expect(chars(g)).toEqual([NF.p8000]);
    expect(trash(g)).toEqual([BEAR]);
  });

  it('protection is only for battle: an effect K.O. still removes it even with a 6000+ opposing Leader', () => {
    const g = pos(
      { characters: [BEAR] },
      { leader: LEADER.kaido, hand: ['OP09-077'], characters: [NF.p8000] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', BEAR));
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([BEAR]);
  });

  it('it can still K.O. as normal when attacking: protection does not stop it from fighting', () => {
    const g = pos({ characters: [BEAR] }, { characters: [{ card: NF.p5000, rested: true }] });
    attack(g, at(g, 'p1', 'characters', BEAR), at(g, 'p2', 'characters', NF.p5000));
    endBattle(g);
    expect(trash(g, 'p2')).toEqual([NF.p5000]);
    expect(kind(g)).toBe('main');
  });

  it('when the opposing 6000+ Character leaves, the protection ends', () => {
    // A 5000 attacker with DON!! has base 5000: with the 8000 Character gone nothing qualifies.
    const g = pos(
      { characters: [{ card: BEAR, rested: true }] },
      { characters: [{ card: NF.p5000, don: 3 }] },
      'p2',
    );
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([NF.p5000]);
    attack(g, at(g, 'p2', 'characters', NF.p5000), at(g, 'p1', 'characters', BEAR));
    endBattle(g);
    expect(chars(g)).toEqual([]);
  });
});
