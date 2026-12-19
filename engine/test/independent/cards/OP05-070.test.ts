/**
 * OP05-070 Fra-Nosuke (Character, Purple, cost 5, 4000, Counter +2000, Straw Hat Crew).
 *
 * Card text: "[DON!! x1] If you have 8 or more DON!! cards on your field, this Character gains [Rush]."
 */
import { describe, expect, it } from 'vitest';
import { canAttackAny, mine } from './helpers-op05-ind-g3.ts';

const ME = 'OP05-070';
const go = (attached: number, active: number, rested = 0) =>
  mine({
    characters: [{ card: ME, don: attached, playedThisTurn: true }],
    costArea: { active, rested },
  });
const me = (g: ReturnType<typeof go>) => g.find('p1', 'characters', ME);

describe('OP05-070 Fra-Nosuke', () => {
  it('1 DON!! attached and 8 on the field (7 + 1): it can attack the turn it was played', () => {
    const g = go(1, 7);
    expect(canAttackAny(g, me(g))).toBe(true);
    expect(g.card(me(g)).keywords).toContain('Rush');
  });

  it('7 DON!! on the field (6 + 1 attached): no Rush, cannot attack', () => {
    const g = go(1, 6);
    expect(canAttackAny(g, me(g))).toBe(false);
    expect(g.card(me(g)).keywords).not.toContain('Rush');
  });

  it('[DON!! x1]: 8 DON!! on the field but none attached: no Rush', () => {
    const g = go(0, 8);
    expect(canAttackAny(g, me(g))).toBe(false);
  });

  it('2 attached DON!! also satisfy [DON!! x1]', () => {
    const g = go(2, 6);
    expect(canAttackAny(g, me(g))).toBe(true);
  });

  it('rested DON!! count (4 active + 3 rested + 1 attached = 8)', () => {
    const g = go(1, 4, 3);
    expect(canAttackAny(g, me(g))).toBe(true);
  });

  it('Rush lets it attack the opponent Leader', () => {
    const g = go(1, 7);
    expect(
      g
        .legal()
        .some((a) => a.type === 'attack' && a.attacker === me(g) && a.target === g.leader('p2')),
    ).toBe(true);
  });

  it('with Rush it can attack a rested opposing Character too', () => {
    const g = mine(
      {
        characters: [{ card: ME, don: 1, playedThisTurn: true }],
        costArea: { active: 7, rested: 0 },
      },
      { characters: [{ card: 'OP02-006', rested: true }] },
    );
    expect(
      g
        .legal()
        .some(
          (a) =>
            a.type === 'attack' &&
            a.attacker === me(g) &&
            a.target === g.find('p2', 'characters', 'OP02-006'),
        ),
    ).toBe(true);
  });

  it('a Fra-Nosuke played on an earlier turn attacks regardless of Rush', () => {
    const g = mine({ characters: [{ card: ME }], costArea: { active: 3, rested: 0 } });
    expect(canAttackAny(g, me(g))).toBe(true);
  });
});
