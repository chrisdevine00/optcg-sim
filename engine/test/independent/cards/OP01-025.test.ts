/**
 * OP01-025 Roronoa Zoro (Red Character, cost 3, 5000, {Straw Hat Crew}/{Supernovas}, Slash).
 * "[Rush] (This card can attack on the turn in which it is played.)"
 */
import { describe, expect, it } from 'vitest';
import { act, attack, canAttack } from '../helpers.ts';
import {
  at,
  attackTargets,
  endBattle,
  handIds,
  kw,
  NF,
  pos,
  playFromHand,
} from './helpers-op01-ind-g2.ts';

const Z = 'OP01-025';

describe('OP01-025 Roronoa Zoro', () => {
  it('has the Rush keyword', () => {
    const g = pos({ characters: [Z] });
    expect(kw(g, at(g, 'p1', 'characters', Z))).toContain('Rush');
  });

  it('can attack the opponent’s Leader on the turn it is played', () => {
    const g = pos({ characters: [{ card: Z, playedThisTurn: true }] });
    expect(canAttack(g, at(g, 'p1', 'characters', Z), g.leader('p2'))).toBe(true);
  });

  it('a vanilla Character played this turn cannot attack (control: only Rush lets Zoro do it)', () => {
    const g = pos({ characters: [{ card: NF.p5000, playedThisTurn: true }] });
    expect(attackTargets(g, at(g, 'p1', 'characters', NF.p5000))).toEqual([]);
  });

  it('playing it from hand and attacking straight away works: 5000 hits the 5000 Leader and takes 1 Life', () => {
    const g = pos({ hand: [Z] });
    playFromHand(g, Z);
    expect(handIds(g)).toEqual([]);
    attack(g, at(g, 'p1', 'characters', Z), g.leader('p2'));
    endBattle(g);
    expect(g.life('p2')).toBe(2);
  });

  it('on the turn it is played it can attack a rested Character too', () => {
    const g = pos(
      { characters: [{ card: Z, playedThisTurn: true }] },
      { characters: [{ card: NF.p4000, rested: true }] },
    );
    const targets = attackTargets(g, at(g, 'p1', 'characters', Z));
    expect(targets).toContain(at(g, 'p2', 'characters', NF.p4000));
  });

  it('Rush does not let it attack active Characters', () => {
    const g = pos({ characters: [{ card: Z, playedThisTurn: true }] }, { characters: [NF.p4000] });
    expect(attackTargets(g, at(g, 'p1', 'characters', Z))).toEqual([g.leader('p2')]);
  });

  it('a rested Zoro cannot attack even with Rush', () => {
    const g = pos({ characters: [{ card: Z, rested: true, playedThisTurn: true }] });
    expect(attackTargets(g, at(g, 'p1', 'characters', Z))).toEqual([]);
  });

  it('after attacking it is rested and cannot attack again that turn', () => {
    const g = pos({ characters: [{ card: Z, playedThisTurn: true }] });
    const z = at(g, 'p1', 'characters', Z);
    attack(g, z, g.leader('p2'));
    endBattle(g);
    expect(attackTargets(g, z)).toEqual([]);
    act(g, { type: 'endTurn' });
  });
});
