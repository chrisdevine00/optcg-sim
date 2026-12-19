/**
 * OP02-014 Whitey Bay (Character, Red, cost 1, 2000, Counter +1000, {Whitebeard Pirates Allies}).
 * "[DON!! x1] This Character can also attack your opponent's active Characters."
 * Rules: normally a Character can attack only the opponent's Leader or rested Characters.
 * Q&A (QA-OP02, OP02-014): it can still attack rested Characters while the effect is on.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { attackTargets } from '../helpers.ts';
import { myTurn, placed, rested, SC, side } from './helpers-op02-ind-g1.ts';

const WB = 'OP02-014';

function game(don: number, opp: PlayerSpec['characters'], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.luffy, SC.c1, { characters: [placed(WB, { don })], ...p1 }),
    side(SC.croc, SC.mohji, { characters: opp }),
  );
}

describe('OP02-014 Whitey Bay: [DON!! x1] can also attack the opponent’s active Characters', () => {
  it('with 1 DON!!: it may attack an active opposing Character', () => {
    const g = game(1, [SC.c1]);
    const t = attackTargets(g, g.find('p1', 'characters', WB));
    expect(t).toContain(g.find('p2', 'characters', SC.c1));
  });

  it('without DON!!: an active opposing Character is not a legal target', () => {
    const g = game(0, [SC.c1]);
    const t = attackTargets(g, g.find('p1', 'characters', WB));
    expect(t).not.toContain(g.find('p2', 'characters', SC.c1));
  });

  it('without DON!!: the Leader is still a legal target (control)', () => {
    const g = game(0, [SC.c1]);
    expect(attackTargets(g, g.find('p1', 'characters', WB))).toEqual([g.leader('p2')]);
  });

  it('without DON!!: a rested opposing Character is a legal target as usual', () => {
    const g = game(0, [rested(SC.c1)]);
    const t = attackTargets(g, g.find('p1', 'characters', WB));
    expect(t).toContain(g.find('p2', 'characters', SC.c1));
  });

  it('Q&A: with the effect on, rested Characters are still legal targets', () => {
    const g = game(1, [rested(SC.c1), SC.c2]);
    const t = attackTargets(g, g.find('p1', 'characters', WB));
    expect(t).toContain(g.find('p2', 'characters', SC.c1));
    expect(t).toContain(g.find('p2', 'characters', SC.c2));
    expect(t).toContain(g.leader('p2'));
    expect(t).toHaveLength(3);
  });

  it('2 DON!! given: still works ([DON!! x1] is "at least 1")', () => {
    const g = game(2, [SC.c1]);
    expect(attackTargets(g, g.find('p1', 'characters', WB))).toContain(
      g.find('p2', 'characters', SC.c1),
    );
  });

  it('every active opposing Character is a target, not just one', () => {
    const g = game(1, [SC.c1, SC.c2, SC.c3]);
    expect(attackTargets(g, g.find('p1', 'characters', WB))).toHaveLength(4);
  });

  it('it only applies to this Character: another attacker without the effect cannot attack an active Character', () => {
    const g = game(1, [SC.c1], { characters: [placed(WB, { don: 1 }), SC.c3] });
    const other = g.find('p1', 'characters', SC.c3);
    expect(attackTargets(g, other)).toEqual([g.leader('p2')]);
  });

  it('a rested Whitey Bay cannot attack at all', () => {
    const g = game(1, [SC.c1], { characters: [placed(WB, { don: 1, rested: true })] });
    expect(attackTargets(g, g.find('p1', 'characters', WB))).toEqual([]);
  });
});
