/**
 * P-006 Monkey.D.Luffy (Red Character, cost 3, 3000, Counter +2000, <Strike>).
 * "[DON!! x2] [Your Turn] This Character gains +2000 power."
 */
import { describe, expect, it } from 'vitest';
import { attack, count, finish, LD, mine, theirs, V } from './helpers-st0109-ind-g6.ts';

const L = 'P-006';

const power = (don: number, turn: 'mine' | 'theirs') => {
  const f = turn === 'mine' ? mine : theirs;
  const g = f({ leader: LD.luffy, characters: [{ card: L, don }] }, { leader: LD.luffy });
  return g.power(g.find('p1', 'characters', L));
};

describe('P-006 Monkey.D.Luffy', () => {
  it('my turn with 2 DON!!: 3000 + 2 x 1000 (DON!!) + 2000 = 7000', () => {
    expect(power(2, 'mine')).toBe(7000);
  });

  it('my turn with 1 DON!!: only the 1000 from the DON!!, no +2000 (DON!! x2 not met)', () => {
    expect(power(1, 'mine')).toBe(4000);
  });

  it('my turn with no DON!!: 3000', () => {
    expect(power(0, 'mine')).toBe(3000);
  });

  it("the opponent's turn with 2 DON!!: no [Your Turn] bonus (3000)", () => {
    expect(power(2, 'theirs')).toBe(3000);
  });

  it('with 3 DON!! it gets the +2000 once: 3000 + 3000 + 2000 = 8000', () => {
    expect(power(3, 'mine')).toBe(8000);
  });

  it('as an attacker with 2 DON!! its 7000 (3000 + 2000 DON!! + 2000) beats a 6000 rested Character', () => {
    const g = mine(
      { leader: LD.luffy, characters: [{ card: L, don: 2 }] },
      { leader: LD.luffy, characters: [{ card: V.c4, rested: true }] },
    );
    attack(g, g.find('p1', 'characters', L), g.find('p2', 'characters', V.c4));
    finish(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('with only 1 DON!! the attacker is 4000 and does not beat a rested 5000 Character', () => {
    const g = mine(
      { leader: LD.luffy, characters: [{ card: L, don: 1 }] },
      { leader: LD.luffy, characters: [{ card: V.c3, rested: true }] },
    );
    attack(g, g.find('p1', 'characters', L), g.find('p2', 'characters', V.c3));
    finish(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('on defense in the opponent turn the bonus is off, so a 5000 attacker K.O.s it', () => {
    const g = theirs(
      { leader: LD.luffy, characters: [{ card: L, don: 2, rested: true }], life: [V.c1, V.c2] },
      { leader: LD.luffy, characters: [V.c3] },
    );
    attack(g, g.find('p2', 'characters', V.c3), g.find('p1', 'characters', L));
    finish(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(count(g, 'p1', 'life')).toBe(2);
  });
});
