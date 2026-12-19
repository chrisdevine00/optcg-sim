/**
 * OP02-111 Fullbody (Navy Character, cost 2, 3000, Counter +1000, <Strike>).
 * "[When Attacking] If you have [Jango], this card gains +3000 power during this battle."
 * Scenery: OP02-100 Jango (the named card), OP01-023 (V.c3, 5000, cost 3) and OP02-006 (V.c5, 7000).
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attack,
  attackLeader,
  C,
  chars,
  mine,
  noDefence,
  power,
  V,
} from './helpers-op02-ind-g5.ts';

const F = C.fullbody;
const J = C.jango;
const fb = (g: TestGame) => g.find('p1', 'characters', F);

describe('OP02-111 Fullbody: [When Attacking] with [Jango], +3000 power this battle', () => {
  it('with [Jango] on your field Fullbody attacks as 6000', () => {
    const g = mine({ characters: [F, J] });
    attackLeader(g, fb(g));
    expect(power(g, fb(g))).toBe(6000);
  });

  it('without [Jango] Fullbody stays at 3000', () => {
    const g = mine({ characters: [F] });
    attackLeader(g, fb(g));
    expect(power(g, fb(g))).toBe(3000);
  });

  it('[Jango] in the hand does not count', () => {
    const g = mine({ characters: [F], hand: [J] });
    attackLeader(g, fb(g));
    expect(power(g, fb(g))).toBe(3000);
  });

  it('the opponent having [Jango] does not count', () => {
    const g = mine({ characters: [F] }, { characters: [J] });
    attackLeader(g, fb(g));
    expect(power(g, fb(g))).toBe(3000);
  });

  it('a rested [Jango] still counts', () => {
    const g = mine({ characters: [F, { card: J, rested: true }] });
    attackLeader(g, fb(g));
    expect(power(g, fb(g))).toBe(6000);
  });

  it('it needs no DON!!: the bonus is there with no DON!! given', () => {
    const g = mine({ characters: [F, J] });
    attackLeader(g, fb(g));
    expect(g.card(fb(g)).don).toBe(0);
    expect(power(g, fb(g))).toBe(6000);
  });

  it('the bonus is for this battle only: back to 3000 after it', () => {
    const g = mine({ characters: [F, J] });
    attackLeader(g, fb(g));
    noDefence(g);
    expect(power(g, fb(g))).toBe(3000);
  });

  it('6000 K.O.s a rested 5000 Character that 3000 would not', () => {
    const g = mine({ characters: [F, J] }, { characters: [{ card: V.c3, rested: true }] });
    attack(g, fb(g), g.find('p2', 'characters', V.c3));
    noDefence(g);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('without [Jango] the same attack does not K.O. the rested 5000 Character', () => {
    const g = mine({ characters: [F] }, { characters: [{ card: V.c3, rested: true }] });
    attack(g, fb(g), g.find('p2', 'characters', V.c3));
    noDefence(g);
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('only Fullbody gains the power, not Jango', () => {
    const g = mine({ characters: [F, J] });
    attackLeader(g, fb(g));
    expect(power(g, g.find('p1', 'characters', J))).toBe(3000);
  });
});
