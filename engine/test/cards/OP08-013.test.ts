/** OP08-013 Robson. */
import { describe, expect, it } from 'vitest';
import { mk } from './helpers-op08g1.ts';

const ID = 'OP08-013';
const robson = (don: number) =>
  mk({ characters: [{ card: ID, don, playedThisTurn: true }], costArea: { active: 7, rested: 0 } });
const canAttack = (g: ReturnType<typeof robson>) =>
  g.isLegal({
    type: 'attack',
    attacker: g.find('p1', 'characters', ID),
    target: g.leader('p2'),
    player: 'p1',
  });

describe('OP08-013 Robson', () => {
  it('[DON!! x2]: with 2 DON!! given, has [Rush] and can attack the turn it was played', () => {
    const g = robson(2);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Rush');
    expect(canAttack(g)).toBe(true);
  });

  it('"x2" means 2 or more: 3 DON!! still gives [Rush]', () => {
    const g = robson(3);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Rush');
  });

  it('with 1 or 0 DON!! given it has no [Rush] and cannot attack the turn it was played', () => {
    for (const n of [0, 1]) {
      const g = robson(n);
      expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Rush');
      expect(canAttack(g)).toBe(false);
    }
  });
});
