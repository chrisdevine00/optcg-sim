/**
 * P-001 Monkey.D.Luffy (Red Character, cost 6, 7000, no Counter, <Strike>, {Straw Hat Crew}/{Supernovas}).
 * "[DON!! x2] This Character gains [Rush]."
 * Official Q&A: if it attacks on the turn it is played and later loses its DON!!, the battle goes on.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  canAttack,
  count,
  finish,
  hasKeyword,
  LD,
  mine,
  play,
  V,
  attack,
} from './helpers-st0109-ind-g6.ts';

const L = 'P-001';

/** Play Luffy this turn, then give him `don` DON!!. */
function played(don: number, p2: object = {}) {
  const g = mine(
    { leader: LD.luffy, hand: [L] },
    { leader: LD.luffy, life: [V.c1, V.c2, V.c3], ...p2 },
  );
  play(g, g.find('p1', 'hand', L));
  const me = g.find('p1', 'characters', L);
  for (let i = 0; i < don; i++) act(g, { type: 'giveDon', target: me });
  return { g, me };
}

describe('P-001 Monkey.D.Luffy', () => {
  it('with 2 DON!! it has [Rush] and can attack the Leader the turn it is played', () => {
    const { g, me } = played(2);
    expect(hasKeyword(g, me, 'Rush')).toBe(true);
    expect(canAttack(g, me, g.leader('p2'))).toBe(true);
  });

  it('with 0 DON!! it cannot attack on the turn it is played', () => {
    const { g, me } = played(0);
    expect(hasKeyword(g, me, 'Rush')).toBe(false);
    expect(canAttack(g, me, g.leader('p2'))).toBe(false);
  });

  it('with only 1 DON!! it still cannot attack ([DON!! x2])', () => {
    const { g, me } = played(1);
    expect(hasKeyword(g, me, 'Rush')).toBe(false);
    expect(canAttack(g, me, g.leader('p2'))).toBe(false);
  });

  it('with 3 DON!! it has [Rush] (x2 is a minimum)', () => {
    const { g, me } = played(3);
    expect(hasKeyword(g, me, 'Rush')).toBe(true);
    expect(canAttack(g, me, g.leader('p2'))).toBe(true);
  });

  it('its attack is a normal 7000 attack: 1 Life is lost', () => {
    const { g, me } = played(2);
    attack(g, me, g.leader('p2'));
    finish(g);
    expect(count(g, 'p2', 'life')).toBe(2);
  });

  it('[Rush] does not allow attacking an active opposing Character', () => {
    const { g, me } = played(2, { characters: [V.c3] });
    expect(canAttack(g, me, g.find('p2', 'characters', V.c3))).toBe(false);
  });

  it('[Rush] allows attacking a rested opposing Character', () => {
    const { g, me } = played(2, { characters: [{ card: V.c3, rested: true }] });
    expect(canAttack(g, me, g.find('p2', 'characters', V.c3))).toBe(true);
  });

  it('a Luffy already on the field without DON!! can attack normally on a later turn', () => {
    const g = mine({ leader: LD.luffy, characters: [L] }, { leader: LD.luffy });
    expect(canAttack(g, g.find('p1', 'characters', L), g.leader('p2'))).toBe(true);
    expect(hasKeyword(g, g.find('p1', 'characters', L), 'Rush')).toBe(false);
  });

  it('it is a 7000 power cost 6 Character', () => {
    const g = mine({ leader: LD.luffy, characters: [L] });
    const c = g.card(g.find('p1', 'characters', L));
    expect(c.power).toBe(7000);
    expect(c.cost).toBe(6);
  });
});
