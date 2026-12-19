/**
 * EB01-003 Kid & Killer (Character, Red, cost 4, 5000, {Kid Pirates}/{Supernovas}).
 *
 * Card text (cards/data):
 *   "[Rush] [When Attacking] If your opponent has 2 or less Life cards, this Character gains
 *    +2000 power during this turn."
 *
 * Q&A Q2: once it has gained +2000, it keeps it for the turn even if the opponent's Life goes up.
 */
import { describe, expect, it } from 'vitest';
import {
  atMain,
  attack,
  canAttackAny,
  C,
  endBattle,
  inst,
  LD,
  myTurn,
  playFromHand,
  side,
  times,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-003';

/** p1's Main Phase with Kid & Killer on the field (it can attack) and `life` Life cards for p2. */
function field(life: number, extra: Parameters<typeof side>[2] = {}) {
  return myTurn(
    side(LD.luffy, C.gordon, { characters: [ME], ...extra }),
    side(LD.kaido, C.mohji, {
      life: times(life, C.mohji),
      characters: [{ card: C.c3, rested: true }],
    }),
  );
}

describe('EB01-003 Kid & Killer', () => {
  it('[Rush]: played from hand this turn it may attack at once', () => {
    const g = myTurn(
      side(LD.luffy, C.gordon, { hand: [ME], costArea: { active: 10, rested: 0 } }),
      side(LD.kaido, C.mohji, { characters: [{ card: C.c3, rested: true }] }),
    );
    const id = playFromHand(g, ME);
    expect(canAttackAny(g, id)).toBe(true);
  });

  it('opponent with 2 Life: +2000 when attacking (5000 -> 7000)', () => {
    const g = field(2);
    const me = inst(g, 'p1', 'characters', ME);
    expect(g.power(me)).toBe(5000);
    attack(g, me, g.leader('p2'));
    expect(g.power(me)).toBe(7000);
  });

  it('opponent with 1 Life: +2000', () => {
    const g = field(1);
    const me = inst(g, 'p1', 'characters', ME);
    attack(g, me, g.leader('p2'));
    expect(g.power(me)).toBe(7000);
  });

  it('opponent with 3 Life: no boost', () => {
    const g = field(3);
    const me = inst(g, 'p1', 'characters', ME);
    attack(g, me, g.leader('p2'));
    expect(g.power(me)).toBe(5000);
  });

  it('opponent with 4 Life: no boost', () => {
    const g = field(4);
    const me = inst(g, 'p1', 'characters', ME);
    attack(g, me, inst(g, 'p2', 'characters', C.c3));
    expect(g.power(me)).toBe(5000);
  });

  it('the boost applies to an attack on a Character as well (the condition only looks at Life)', () => {
    const g = field(2);
    const me = inst(g, 'p1', 'characters', ME);
    attack(g, me, inst(g, 'p2', 'characters', C.c3));
    expect(g.power(me)).toBe(7000);
  });

  it('Q2 / "during this turn": still 7000 after the battle ends', () => {
    const g = field(2);
    const me = inst(g, 'p1', 'characters', ME);
    attack(g, me, inst(g, 'p2', 'characters', C.c3));
    endBattle(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(me)).toBe(7000);
  });

  it('the +2000 beats a 7000-power blocker-less defender: a 7000 Character is K.O.d (power 7000 >= 7000)', () => {
    const g = myTurn(
      side(LD.luffy, C.gordon, { characters: [ME] }),
      side(LD.kaido, C.mohji, {
        life: times(2, C.mohji),
        characters: [{ card: C.c5, rested: true }],
      }),
    );
    const me = inst(g, 'p1', 'characters', ME);
    const target = inst(g, 'p2', 'characters', C.c5);
    attack(g, me, target);
    endBattle(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });
});
