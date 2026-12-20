/**
 * ST05-008 Shiki (Character, Purple, cost 6, 7000, Counter +1000, {FILM}/{Golden Lion Pirates}).
 * "If you have 8 or more DON!! cards on your field, this Character cannot be K.O.'d in battle."
 * Official Q&A: all DON!! in the Leader, Character, Stage and cost areas count, given ones included.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  chars,
  endBattle,
  choose,
  NF,
  playFromHand,
  pos,
  VN,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST05-008';

/** p2's 10000 power attacker hits the rested Shiki. */
function shikiAttacked(p1: Record<string, unknown>) {
  const g = pos(
    { characters: [{ card: U, rested: true }], ...p1 },
    { characters: [NF.p10000] },
    'p2',
  );
  attack(g, at(g, 'p2', 'characters', NF.p10000), at(g, 'p1', 'characters', U));
  endBattle(g);
  return g;
}

describe('ST05-008 Shiki', () => {
  it('8 DON!! on the field: not K.O.d in battle by a 10000 power attacker (the boundary)', () => {
    const g = shikiAttacked({ costArea: { active: 8, rested: 0 } });
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('7 DON!! on the field: K.O.d in battle', () => {
    const g = shikiAttacked({ costArea: { active: 7, rested: 0 } });
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('10 DON!! on the field (8 or more): not K.O.d', () => {
    const g = shikiAttacked({});
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('rested DON!! count: 8 rested DON!! protect Shiki', () => {
    const g = shikiAttacked({ costArea: { active: 0, rested: 8 } });
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('Q&A: DON!! given to Characters count: 7 in the cost area + 1 given = 8', () => {
    const g = shikiAttacked({
      costArea: { active: 7, rested: 0 },
      characters: [
        { card: U, rested: true },
        { card: VN.c1, don: 1 },
      ],
    });
    expect(chars(g, 'p1')).toContain(U);
  });

  it('Q&A: DON!! given to Shiki itself count', () => {
    const g = shikiAttacked({
      costArea: { active: 5, rested: 0 },
      characters: [{ card: U, rested: true, don: 3 }],
    });
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('the opponent’s DON!! do not count: 7 own DON!! leave Shiki vulnerable', () => {
    const g = shikiAttacked({ costArea: { active: 7, rested: 0 } });
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('also holds when Shiki attacks and loses the battle (7000 vs 10000)', () => {
    const g = pos(
      { characters: [U], costArea: { active: 8, rested: 0 } },
      { characters: [{ card: NF.p10000, rested: true }] },
    );
    attack(g, at(g, 'p1', 'characters', U), at(g, 'p2', 'characters', NF.p10000));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('it only stops K.O. in battle: an effect K.O. still works with 8 DON!!', () => {
    const g = pos(
      { characters: [U], costArea: { active: 8, rested: 0 } },
      { hand: ['ST04-015'] },
      'p2',
    );
    // ST04-015 Brachio Bomber: [Main] K.O. up to 1 Character with a cost of 6 or less (Shiki costs 6).
    playFromHand(g, 'ST04-015');
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(chars(g, 'p1')).toEqual([]);
  });
});
