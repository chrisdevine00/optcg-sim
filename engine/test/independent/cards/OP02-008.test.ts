/**
 * OP02-008 Jozu (Character, Red, cost 4, 4000, Counter +2000, {Whitebeard Pirates}).
 * "[DON!! x1] If you have 2 or less Life cards and your Leader's type includes "Whitebeard Pirates",
 * this Character gains [Rush]."
 * Rules: a Character played this turn cannot attack without [Rush] (CR 3-7-4).
 */
import { describe, expect, it } from 'vitest';
import { canAttackAny, game2 } from './helpers-op02-ind-g1.ts';

const J = 'OP02-008';

describe('OP02-008 Jozu: [DON!! x1] with 2 or less Life and a Whitebeard Pirates Leader, gains [Rush]', () => {
  it('all conditions met: a Jozu played this turn can attack (Rush)', () => {
    const g = game2({ don: 1, life: 2 });
    expect(canAttackAny(g, g.find('p1', 'characters', J))).toBe(true);
  });

  it('no DON!! given: no Rush, cannot attack the turn it is played', () => {
    const g = game2({ don: 0, life: 2 });
    expect(canAttackAny(g, g.find('p1', 'characters', J))).toBe(false);
  });

  it('3 Life cards: no Rush', () => {
    const g = game2({ don: 1, life: 3 });
    expect(canAttackAny(g, g.find('p1', 'characters', J))).toBe(false);
  });

  it('Leader without "Whitebeard Pirates" in its type: no Rush', () => {
    const g = game2({ don: 1, life: 2, leader: 'ST01-001' });
    expect(canAttackAny(g, g.find('p1', 'characters', J))).toBe(false);
  });

  it('1 Life card: Rush ("2 or less" includes fewer)', () => {
    const g = game2({ don: 1, life: 1 });
    expect(canAttackAny(g, g.find('p1', 'characters', J))).toBe(true);
  });

  it('0 Life cards: Rush', () => {
    const g = game2({ don: 1, life: 0 });
    expect(canAttackAny(g, g.find('p1', 'characters', J))).toBe(true);
  });

  it('more than 1 DON!! given still counts ([DON!! x1] is "at least")', () => {
    const g = game2({ don: 2, life: 2 });
    expect(canAttackAny(g, g.find('p1', 'characters', J))).toBe(true);
  });

  it('not played this turn and no Rush condition: it can attack normally (control)', () => {
    const g = game2({ don: 0, life: 4, fresh: false });
    expect(canAttackAny(g, g.find('p1', 'characters', J))).toBe(true);
  });

  it('with Rush it can attack the opponent’s Leader', () => {
    const g = game2({ don: 1, life: 2 });
    const j = g.find('p1', 'characters', J);
    expect(
      g.legal().some((a) => a.type === 'attack' && a.attacker === j && a.target === g.leader('p2')),
    ).toBe(true);
  });
});
