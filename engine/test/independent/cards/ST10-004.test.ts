/**
 * ST10-004 Sanji (Character, Red, cost 6, 6000, Counter +1000, {Straw Hat Crew}).
 * "[On Play] If your opponent has a Character with 5000 or more power, this Character gains [Rush]
 *  during this turn."
 * Official Q&A: once Rush is gained it stays for the turn even if the opponent's 5000+ Character
 * leaves or shrinks.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  canAttackAny,
  choose,
  kind,
  LD,
  playFromHand,
  payDon,
  pos,
  ST10,
  PW,
  SHRINK,
  VN,
} from './helpers-st10-14-ind-g1.ts';
import { attack } from '../helpers.ts';

const U = 'ST10-004';

const game = (p2chars: string[], p1: Record<string, unknown> = {}) =>
  pos({ hand: [U], ...p1 }, { characters: p2chars });

describe('ST10-004 Sanji', () => {
  it('opponent has a 5000 power Character (the boundary): Sanji can attack the turn he is played', () => {
    const g = game([VN.c3]);
    playFromHand(g, U);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it('opponent has a 9000 power Character: gains [Rush]', () => {
    const g = game([VN.c7]);
    playFromHand(g, U);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it("opponent's strongest Character has 4000 power: no [Rush], Sanji cannot attack", () => {
    const g = game([VN.c2, VN.c1]);
    playFromHand(g, U);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(false);
  });

  it('opponent has no Characters: no [Rush]', () => {
    const g = game([]);
    playFromHand(g, U);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(false);
  });

  it("the opponent's Leader (5000 power) is not a Character: no [Rush]", () => {
    const g = pos({ hand: [U] }, { leader: LD.luffy, characters: [] });
    expect(g.power(g.leader('p2'))).toBe(5000);
    playFromHand(g, U);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(false);
  });

  it('a Character of my own with 5000+ power does not count', () => {
    const g = game([], { characters: [VN.c5] });
    playFromHand(g, U);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(false);
  });

  it('uses current power: a 6000 Character shrunk to 3000 by an earlier effect gives no [Rush]', () => {
    const g = game([VN.c4], { hand: [U, SHRINK.power3000], costArea: { active: 10, rested: 0 } });
    playFromHand(g, SHRINK.power3000);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(3000);
    playFromHand(g, U);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(false);
  });

  it("Rush lets Sanji attack the opponent's Leader: the attack is declared and reaches the Block Step", () => {
    const g = game([VN.c3]);
    playFromHand(g, U);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(kind(g)).toBe('block');
  });

  it('Q&A: [Rush] is kept this turn after the 5000+ Character leaves the field', () => {
    // Gum-Gum Lightning (OP09-077, cost 2, DON!! -2: K.O. up to 1 Character with 6000 power or less).
    const g = pos({ leader: ST10.law, hand: [U, 'OP09-077'] }, { characters: [PW.p2000, VN.c3] });
    playFromHand(g, U);
    playFromHand(g, 'OP09-077');
    if (kind(g) === 'optional') accept(g);
    payDon(g, 2);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([PW.p2000]);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it('a Sanji played without a 5000+ Character does not get [Rush] later when one appears', () => {
    const g = game([VN.c2]);
    playFromHand(g, U);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(false);
  });
});
