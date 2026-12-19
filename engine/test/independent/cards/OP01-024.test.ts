/**
 * OP01-024 Monkey.D.Luffy (Red Character, cost 2, 3000, Counter +1000, Strike, {Straw Hat Crew}/{Supernovas}).
 * "[DON!! x2] This Character cannot be K.O.'d in battle by "Strike" attribute Characters.
 * [Activate: Main] [Once Per Turn] Give this Character up to 2 rested DON!! cards."
 * Official Q&A: it can still be K.O.'d by the effects of Strike Characters; the protection is for battle results only.
 */
import { describe, expect, it } from 'vitest';
import { endTurn } from '../helpers.ts';
import {
  activate,
  at,
  attack,
  canActivate,
  chars,
  donOf,
  choose,
  endBattle,
  playFromHand,
  kind,
  NF,
  optionChoices,
  pickOpt,
  pos,
  SC1,
  trash,
} from './helpers-op01-ind-g2.ts';

const L = 'OP01-024';

/** p2 attacks p1's rested Luffy (with `don` DON!! given) with `attacker`; the battle runs on. */
function theyAttackLuffy(attacker: string, don: number) {
  const g = pos({ characters: [{ card: L, rested: true, don }] }, { characters: [attacker] }, 'p2');
  attack(g, at(g, 'p2', 'characters', attacker), at(g, 'p1', 'characters', L));
  endBattle(g);
  return g;
}

describe('OP01-024 Monkey.D.Luffy', () => {
  it('[DON!! x2]: a Strike attacker (6000 vs 3000) does not K.O. it in battle', () => {
    const g = theyAttackLuffy(SC1.c4, 2);
    expect(chars(g, 'p1')).toEqual([L]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('with only 1 DON!! given the protection is off: the Strike attacker K.O.s it', () => {
    const g = theyAttackLuffy(SC1.c4, 1);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([L]);
  });

  it('with no DON!! given it is K.O.\u2019d by a Strike attacker', () => {
    const g = theyAttackLuffy(SC1.c4, 0);
    expect(trash(g, 'p1')).toEqual([L]);
  });

  it('[DON!! x2] means 2 or more: with 3 DON!! it is still protected', () => {
    const g = theyAttackLuffy(SC1.c4, 3);
    expect(chars(g, 'p1')).toEqual([L]);
  });

  it('only against "Strike" attribute: a Slash attacker of the same power K.O.s it even with 2 DON!!', () => {
    const g = theyAttackLuffy(SC1.slash6000, 2);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([L]);
  });

  it('[Activate: Main] gives it 2 rested DON!! (they come from the rested DON!! in the cost area)', () => {
    const g = pos({ characters: [L], costArea: { active: 6, rested: 4 } });
    const l = at(g, 'p1', 'characters', L);
    activate(g, l);
    pickOpt(g, '2');
    expect(g.card(l).don).toBe(2);
    expect(donOf(g, 'p1')).toMatchObject({ active: 6, rested: 2 });
  });

  it('only rested DON!! can be given: with 1 rested DON!! (and 5 active) it gets 1, active DON!! stay put', () => {
    const g = pos({ characters: [L], costArea: { active: 5, rested: 1 } });
    const l = at(g, 'p1', 'characters', L);
    activate(g, l);
    expect(optionChoices(g)).not.toContain('2');
    pickOpt(g, '1');
    expect(g.card(l).don).toBe(1);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 0 });
  });

  it('with no rested DON!! in the cost area nothing can be given', () => {
    const g = pos({ characters: [L], costArea: { active: 8, rested: 0 } });
    const l = at(g, 'p1', 'characters', L);
    if (canActivate(g, l)) {
      activate(g, l);
      if (kind(g) === 'choose') {
        expect(optionChoices(g)).not.toContain('1');
        expect(optionChoices(g)).not.toContain('2');
        pickOpt(g, '0');
      }
    }
    expect(g.card(l).don).toBe(0);
    expect(donOf(g, 'p1')).toMatchObject({ active: 8, rested: 0 });
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered', () => {
    const g = pos({ characters: [L], costArea: { active: 4, rested: 6 } });
    const l = at(g, 'p1', 'characters', L);
    activate(g, l);
    pickOpt(g, '2');
    expect(g.card(l).don).toBe(2);
    expect(canActivate(g, l)).toBe(false);
  });

  it('the DON!! it was given stay on it: next turn of the opponent, a Strike attacker cannot K.O. the rested Luffy', () => {
    const g = pos(
      { characters: [{ card: L, rested: true }], costArea: { active: 4, rested: 6 } },
      { characters: [SC1.c4] },
    );
    const l = at(g, 'p1', 'characters', L);
    activate(g, l);
    pickOpt(g, '2');
    endTurn(g);
    attack(g, at(g, 'p2', 'characters', SC1.c4), l);
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([L]);
  });

  it('Q&A: the protection is for battle only: an effect of a Strike Character (OP05-011 Kuma) can still K.O. it', () => {
    // Round Table (-10000) drops Luffy to -7000 power, then Kuma's [On Play] K.O. (2000 power or less) takes it.
    const g = pos(
      { characters: [{ card: L, rested: true, don: 2 }] },
      { hand: ['OP01-027', 'OP05-011'] },
      'p2',
    );
    const l = at(g, 'p1', 'characters', L);
    playFromHand(g, 'OP01-027');
    choose(g, [l]);
    playFromHand(g, 'OP05-011');
    choose(g, [l]);
    expect(trash(g, 'p1')).toEqual([L]);
  });

  it('a Character not named Luffy gets no protection: same attack K.O.s a plain 3000 Character with 2 DON!!', () => {
    const g = pos(
      { characters: [{ card: NF.p3000, rested: true, don: 2 }] },
      { characters: [SC1.c4] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', SC1.c4), at(g, 'p1', 'characters', NF.p3000));
    endBattle(g);
    expect(trash(g, 'p1')).toEqual([NF.p3000]);
  });
});
