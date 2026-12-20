/**
 * ST09-004 Kaido (Yellow Character, cost 4, 5000, Counter +1000, {Animal Kingdom Pirates}/{The Four Emperors}).
 * "[DON!! x1] If you have 2 or less Life cards, this Character cannot be K.O.'d in battle."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  chars,
  finish,
  hand,
  LD,
  lightning,
  mine,
  theirs,
  trash,
  V,
} from './helpers-st0109-ind-g6.ts';

const K = 'ST09-004';
const LIFE = (n: number) => Array.from({ length: n }, () => V.gordon);

/** p2 attacks p1's rested Kaido (holding `don` DON!!) with a 7000 Character; p1 has `life` Life. */
function defend(life: number, don: number) {
  const g = theirs(
    { leader: LD.luffy, characters: [{ card: K, rested: true, don }], life: LIFE(life) },
    { leader: LD.luffy, characters: [V.c5] },
  );
  attack(g, g.find('p2', 'characters', V.c5), g.find('p1', 'characters', K));
  finish(g);
  return g;
}

describe('ST09-004 Kaido', () => {
  it('2 Life and 1 DON!!: it survives a stronger attacker in battle', () => {
    const g = defend(2, 1);
    expect(chars(g, 'p1')).toEqual([K]);
    expect(g.eventsOfType('KO')).toHaveLength(0);
  });

  it('1 Life: still protected ("2 or less")', () => {
    expect(chars(defend(1, 1), 'p1')).toEqual([K]);
  });

  it('0 Life: still protected', () => {
    expect(chars(defend(0, 1), 'p1')).toEqual([K]);
  });

  it('3 Life: the condition fails and it is K.O.d in battle', () => {
    const g = defend(3, 1);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([K]);
  });

  it('2 Life but no DON!! given: the [DON!! x1] condition fails and it is K.O.d', () => {
    expect(chars(defend(2, 0), 'p1')).toEqual([]);
  });

  it('2 DON!! given (x1 is a minimum): protected', () => {
    expect(chars(defend(2, 2), 'p1')).toEqual([K]);
  });

  it('the protection covers battle only: an effect K.O. (Gum-Gum Lightning) still removes it', () => {
    const g = theirs(
      { leader: LD.luffy, characters: [{ card: K, don: 1 }], life: LIFE(2) },
      { leader: LD.akp, hand: ['OP09-077'] },
    );
    lightning(g, g.find('p1', 'characters', K));
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('as an attacker it K.O.s a smaller rested Character as usual', () => {
    const g = mine(
      { leader: LD.luffy, characters: [{ card: K, don: 1 }], life: LIFE(2) },
      { leader: LD.luffy, characters: [{ card: V.c3, rested: true }] },
    );
    attack(g, g.find('p1', 'characters', K), g.find('p2', 'characters', V.c3));
    finish(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(chars(g, 'p1')).toEqual([K]);
  });

  it('it is a plain 5000 power cost 4 Character with no other keyword', () => {
    const g = mine({ leader: LD.luffy, characters: [K] });
    const c = g.card(g.find('p1', 'characters', K));
    expect(c.power).toBe(5000);
    expect(c.cost).toBe(4);
    expect(c.keywords).toEqual([]);
  });
});
