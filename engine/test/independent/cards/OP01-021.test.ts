/**
 * OP01-021 Franky (Red Character, cost 3, 4000, {Straw Hat Crew}, Ranged).
 * "[DON!! x1] This Character can also attack your opponent's active Characters."
 * Official Q&A: it has no Rush, so it cannot attack on the turn it is played.
 */
import { describe, expect, it } from 'vitest';
import { attack, canAttack } from '../helpers.ts';
import { at, attackTargets, chars, endBattle, NF, pos, trash } from './helpers-op01-ind-g2.ts';

const F = 'OP01-021';

describe('OP01-021 Franky', () => {
  it('with 1 DON!! given, Franky may attack an active opposing Character', () => {
    const g = pos({ characters: [{ card: F, don: 1 }] }, { characters: [NF.p4000] });
    const f = at(g, 'p1', 'characters', F);
    expect(attackTargets(g, f)).toContain(at(g, 'p2', 'characters', NF.p4000));
  });

  it('with no DON!! given, Franky cannot attack an active Character, only the Leader', () => {
    const g = pos({ characters: [F] }, { characters: [NF.p4000] });
    const f = at(g, 'p1', 'characters', F);
    expect(attackTargets(g, f)).toEqual([g.leader('p2')]);
  });

  it('[DON!! x1] means 1 or more: with 2 DON!! given it still works', () => {
    const g = pos({ characters: [{ card: F, don: 2 }] }, { characters: [NF.p4000] });
    expect(canAttack(g, at(g, 'p1', 'characters', F), at(g, 'p2', 'characters', NF.p4000))).toBe(
      true,
    );
  });

  it('a Character without the effect (same position, no Franky) cannot attack an active Character', () => {
    const g = pos({ characters: [{ card: NF.p5000, don: 1 }] }, { characters: [NF.p4000] });
    const c = at(g, 'p1', 'characters', NF.p5000);
    expect(canAttack(g, c, at(g, 'p2', 'characters', NF.p4000))).toBe(false);
  });

  it('can still attack the opponent’s Leader and a rested Character as usual', () => {
    const g = pos(
      { characters: [{ card: F, don: 1 }] },
      { characters: [{ card: NF.p4000, rested: true }] },
    );
    const f = at(g, 'p1', 'characters', F);
    expect(attackTargets(g, f)).toEqual(
      [g.leader('p2'), at(g, 'p2', 'characters', NF.p4000)].sort(),
    );
  });

  it('every active opposing Character is a legal target, not just one', () => {
    const g = pos(
      { characters: [{ card: F, don: 1 }] },
      { characters: [NF.p4000, NF.p6000, NF.p3000] },
    );
    const targets = attackTargets(g, at(g, 'p1', 'characters', F));
    for (const c of [NF.p4000, NF.p6000, NF.p3000]) {
      expect(targets).toContain(at(g, 'p2', 'characters', c));
    }
  });

  it('attacking an active Character works in battle: 4000 + 1000 DON!! beats a 4000 Character and K.O.s it', () => {
    const g = pos({ characters: [{ card: F, don: 1 }] }, { characters: [NF.p4000] });
    attack(g, at(g, 'p1', 'characters', F), at(g, 'p2', 'characters', NF.p4000));
    endBattle(g);
    expect(trash(g, 'p2')).toEqual([NF.p4000]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('Q&A: it has no Rush, so on the turn it is played it cannot attack at all, even with DON!! given', () => {
    const g = pos(
      { characters: [{ card: F, don: 1, playedThisTurn: true }] },
      { characters: [NF.p4000] },
    );
    const f = at(g, 'p1', 'characters', F);
    expect(attackTargets(g, f)).toEqual([]);
  });

  it('the opponent’s Franky gets no such reach on my Characters unless it has DON!! (my active Characters are safe)', () => {
    const g = pos({ characters: [NF.p4000] }, { characters: [F] }, 'p2');
    const f = at(g, 'p2', 'characters', F);
    expect(attackTargets(g, f)).toEqual([g.leader('p1')]);
  });
});
