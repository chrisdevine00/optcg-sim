/**
 * P-003 Eustass"Captain"Kid (Green Character, cost 3, 4000, Counter +1000, <Special>).
 * "[DON!! x2] This Character gains [Double Attack]."
 */
import { describe, expect, it } from 'vitest';
import { attack, count, finish, hasKeyword, LD, mine, V } from './helpers-st0109-ind-g6.ts';

const K = 'P-003';

function swing(don: number, life = 4) {
  const g = mine(
    { leader: LD.luffy, characters: [{ card: K, don }] },
    { leader: LD.luffy, life: Array.from({ length: life }, () => V.c1) },
  );
  const me = g.find('p1', 'characters', K);
  attack(g, me, g.leader('p2'));
  finish(g);
  return { g, me };
}

describe('P-003 Eustass"Captain"Kid', () => {
  it('with 2 DON!! it has [Double Attack] and deals 2 damage to the Leader', () => {
    const { g, me } = swing(2);
    expect(hasKeyword(g, me, 'Double Attack')).toBe(true);
    expect(count(g, 'p2', 'life')).toBe(2);
  });

  it('with 1 DON!! it has no [Double Attack] and deals 1 damage', () => {
    const { g, me } = swing(1);
    expect(hasKeyword(g, me, 'Double Attack')).toBe(false);
    expect(count(g, 'p2', 'life')).toBe(3);
  });

  it('with 0 DON!! it has 4000 power, below the Leader 5000, so the attack deals no damage', () => {
    expect(count(swing(0).g, 'p2', 'life')).toBe(4);
  });

  it('with 3 DON!! it still has [Double Attack] (x2 is a minimum)', () => {
    const { g, me } = swing(3);
    expect(hasKeyword(g, me, 'Double Attack')).toBe(true);
    expect(count(g, 'p2', 'life')).toBe(2);
  });

  it('with 1 Life left, 2 damage still only takes the last card and the game ends', () => {
    const { g } = swing(2, 1);
    expect(count(g, 'p2', 'life')).toBe(0);
  });

  it('a blocked Double Attack deals no damage at all', () => {
    const g = mine(
      { leader: LD.luffy, characters: [{ card: K, don: 2 }] },
      { leader: LD.luffy, life: [V.c1, V.c2, V.c3, V.c4], characters: [V.blocker] },
    );
    attack(g, g.find('p1', 'characters', K), g.leader('p2'));
    g.act({ type: 'block', blocker: g.find('p2', 'characters', V.blocker), player: 'p2' });
    finish(g);
    expect(count(g, 'p2', 'life')).toBe(4);
  });

  it('it is a 4000 power cost 3 Character', () => {
    const { g, me } = swing(0);
    const c = g.card(me);
    expect(c.power).toBe(4000);
    expect(c.cost).toBe(3);
  });
});
