/**
 * ST08-013 Mr.2.Bon.Kurei(Bentham) (Black Character, cost 5, 6000, {Former Baroque Works}).
 * "[DON!! x1] At the end of a battle in which this Character battles your opponent's Character, you may K.O. the
 *  opponent's Character you battled with. If you do, K.O. this Character."
 * Official Q&A: if this Character loses the battle and is K.O.'d, it is in the trash at the end of the battle, so the
 * effect cannot be activated.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  attack,
  chars,
  decline,
  kind,
  pos,
  resolveHits,
  trash,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST08-013';

/** p1's Bon Kurei (with `don` DON!!) attacks p2's rested Character `target`; stops at the first decision after the battle. */
function attackerGame(target: string, don = 1) {
  const g = pos(
    { characters: [{ card: U, don }], costArea: { active: 10 - don, rested: 0 } },
    { characters: [{ card: target, rested: true }] },
  );
  attack(g, at(g, 'p1', 'characters', U), at(g, 'p2', 'characters', target));
  resolveHits(g);
  return g;
}

/** p2's active `attacker` attacks p1's rested Bon Kurei (with `don` DON!!). */
function defenderGame(attacker: string, don = 1) {
  const g = pos(
    { characters: [{ card: U, don, rested: true }], costArea: { active: 10 - don, rested: 0 } },
    { characters: [attacker] },
    'p2',
  );
  attack(g, at(g, 'p2', 'characters', attacker), at(g, 'p1', 'characters', U));
  resolveHits(g);
  return g;
}

describe('ST08-013 Mr.2.Bon.Kurei(Bentham)', () => {
  it('attacking a stronger opposing Character (8000, above its 7000 with 1 DON!!): both survive the battle, then it may K.O. it', () => {
    const g = attackerGame(VN.c6);
    expect(kind(g)).toBe('optional');
    expect(chars(g, 'p1')).toEqual([U]);
    expect(chars(g, 'p2')).toEqual([VN.c6]);
  });

  it('accepting K.O.s the opposing Character AND then Bon Kurei itself', () => {
    const g = attackerGame(VN.c6);
    accept(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([VN.c6]);
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it('"you may": declining leaves both on the field', () => {
    const g = attackerGame(VN.c6);
    decline(g);
    expect(chars(g, 'p2')).toEqual([VN.c6]);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(kind(g)).toBe('main');
  });

  it('without a DON!! card the effect does not happen', () => {
    const g = attackerGame(VN.c6, 0);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([VN.c6]);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('[DON!! x1] means at least 1: two DON!! cards also work', () => {
    const g = attackerGame(VN.c7, 2);
    expect(kind(g)).toBe('optional');
    accept(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('a battle against the Leader does not count', () => {
    const g = pos({ characters: [{ card: U, don: 1 }], costArea: { active: 9, rested: 0 } }, {});
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    resolveHits(g);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p1')).toEqual([U]);
    expect(g.life('p2')).toBe(2);
  });

  it("when it wins the battle itself, the opposing Character is already K.O.'d and Bon Kurei is not", () => {
    const g = attackerGame(VN.c3);
    if (kind(g) === 'optional') accept(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it("defending in the opponent's turn: it survives a 5000 attacker, then may K.O. it (and itself)", () => {
    const g = defenderGame(VN.c3);
    expect(kind(g)).toBe('optional');
    accept(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('defending: declining keeps both', () => {
    const g = defenderGame(VN.c3);
    decline(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it("Q&A: if Bon Kurei loses the battle and is K.O.'d (7000 attacker), the effect cannot be used", () => {
    const g = defenderGame(VN.c5);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([U]);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([VN.c5]);
  });

  it('defending without DON!! has no effect', () => {
    const g = defenderGame(VN.c3, 0);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });
});
