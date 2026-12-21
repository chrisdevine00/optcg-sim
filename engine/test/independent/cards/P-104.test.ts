/**
 * P-104 Shanks (Purple Character, cost 8, 10000, no Counter, {The Four Emperors}/{Red-Haired Pirates}/{Former Roger Pirates}).
 * "If either you or your opponent has 10 DON!! cards on the field, this Character cannot be removed
 *  from the field by your opponent's effects."
 * Q&A Q30: EB01-039 Ragnaraku ([Main] DON!! -1: K.O. up to 1 Character with a cost of 8 or less) can be
 *  activated, and the DON!! -1 cost lowers my DON!! count to 9, after which the opponent's Shanks can be K.O.d.
 * The only cost-8 reach in the card pool without side conditions is Ragnaraku, so every effect test uses it
 * from my Main Phase against the opponent's Shanks (the DON!! -1 is paid before the targets are chosen).
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  chars,
  choose,
  decision,
  donOf,
  endBattle,
  kind,
  LD,
  payDon,
  playFromHand,
  pos,
  trash,
  VN,
  yesIfOptional,
} from './helpers-prest-ind-g2.ts';

const U = 'P-104';
const RAGNARAKU = 'EB01-039';

/**
 * p1 (active, Purple Leader) plays Ragnaraku (cost 5) with `mine` DON!! on the field in total; the opponent
 * has `theirs`. Pays DON!! -1, then stops at the target choice (or wherever the engine goes).
 */
function ragnaraku(mine: number, theirs: number, given = 0) {
  const g = pos(
    {
      leader: given ? { card: LD.kaido, don: given } : LD.kaido,
      hand: [RAGNARAKU],
      costArea: { active: mine - given, rested: 0 },
    },
    {
      characters: [U, VN.c3],
      costArea: { active: theirs, rested: 0 },
    },
  );
  playFromHand(g, RAGNARAKU);
  yesIfOptional(g);
  payDon(g, 1, 'costRested');
  return g;
}

describe('P-104 Shanks', () => {
  it('Q&A Q30: I have 10 DON!!, the opponent 9: paying DON!! -1 first makes it 9 and 9, so Shanks can be targeted', () => {
    const g = ragnaraku(10, 9);
    expect(donOf(g, 'p1').deck).toBe(1);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', U)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g, 'p2')).toEqual([U]);
  });

  it('the opponent (Shanks controller) has 10 DON!!: targeting Shanks does not remove it', () => {
    const g = ragnaraku(9, 10);
    expect(kind(g)).toBe('choose');
    // A "cannot be removed" Character may still be chosen; the effect then leaves it alone.
    choose(g, [at(g, 'p2', 'characters', U)]);
    expect(chars(g, 'p2')).toEqual([U, VN.c3]);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('both have 10 before my cost: after DON!! -1 the Shanks controller still has 10, so it stays', () => {
    const g = ragnaraku(10, 10);
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', U)]);
    expect(chars(g, 'p2')).toContain(U);
  });

  it('protection is only for Shanks: the other Character is K.O.d normally', () => {
    const g = ragnaraku(9, 10);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([U]);
    expect(trash(g, 'p2')).toEqual([VN.c3]);
  });

  it('boundary: 9 DON!! each (8 and 9 after the cost): not protected, Shanks is K.O.d', () => {
    const g = ragnaraku(9, 9);
    choose(g, [at(g, 'p2', 'characters', U)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g, 'p2')).toEqual([U]);
  });

  it('DON!! given to a Leader count as on the field: 9 in the cost area + 1 given is 10, Shanks stays', () => {
    const g = pos(
      { leader: LD.kaido, hand: [RAGNARAKU], costArea: { active: 10, rested: 0 } },
      {
        leader: { card: LD.croc, don: 1 },
        characters: [U, VN.c3],
        costArea: { active: 9, rested: 0 },
      },
    );
    playFromHand(g, RAGNARAKU);
    yesIfOptional(g);
    payDon(g, 1, 'costRested');
    choose(g, [at(g, 'p2', 'characters', U)]);
    expect(chars(g, 'p2')).toContain(U);
  });

  it('the Shanks controller has 10 DON!! and the attacker only 9: Shanks stays when the opponent aims at it', () => {
    const g = pos(
      { characters: [U, VN.c3], costArea: { active: 10, rested: 0 } },
      { leader: LD.kaido, hand: [RAGNARAKU], costArea: { active: 9, rested: 0 } },
      'p2',
    );
    playFromHand(g, RAGNARAKU);
    yesIfOptional(g);
    payDon(g, 1, 'costRested');
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(chars(g, 'p1')).toEqual([U, VN.c3]);
  });

  it('it is only protected from effects: a battle K.O.s it even when I have 10 DON!!', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c10] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c10), at(g, 'p1', 'characters', U));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('with no DON!! at 10 and a rested Shanks, 10000 power: a 10000 power attacker K.O.s it in battle (tie)', () => {
    const g = pos(
      { characters: [{ card: U, rested: true }], costArea: { active: 5, rested: 0 } },
      { leader: { card: LD.kid, don: 5 }, costArea: { active: 4, rested: 0 } },
      'p2',
    );
    attack(g, g.leader('p2'), at(g, 'p1', 'characters', U));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(decision(g)?.player).toBe('p2');
  });

  it('declining the DON!! -1 of Ragnaraku: nothing is removed and no DON!! is returned', () => {
    const g = pos(
      { leader: LD.kaido, hand: [RAGNARAKU], costArea: { active: 9, rested: 0 } },
      { characters: [U, VN.c3], costArea: { active: 9, rested: 0 } },
    );
    playFromHand(g, RAGNARAKU);
    if (decision(g)?.kind === 'optional') {
      g.act({ type: 'optional', accept: false });
    }
    expect(chars(g, 'p2')).toEqual([U, VN.c3]);
    expect(donOf(g, 'p1').deck).toBe(1);
  });
});
