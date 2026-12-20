/** ST01-004 Sanji. */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_BLUE, PLAIN_PURPLE } from './helpers.ts';

const ID = 'ST01-004';
const sanji = (don: number, rested = false) =>
  game(
    {
      leader: PLAIN_PURPLE,
      characters: [{ card: ID, don, rested, playedThisTurn: true }],
      costArea: { active: 7, rested: 0 },
    },
    { leader: PLAIN_BLUE },
  );
const canAttack = (g: ReturnType<typeof sanji>) =>
  g.isLegal({
    type: 'attack',
    attacker: g.find('p1', 'characters', ID),
    target: g.leader('p2'),
    player: 'p1',
  });

describe('ST01-004 Sanji', () => {
  it('[DON!! x2]: with 2 DON!! given, has [Rush] and can attack the turn it was played', () => {
    const g = sanji(2);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Rush');
    expect(canAttack(g)).toBe(true);
  });

  it('"x2" means 2 or more: 3 DON!! still gives [Rush]', () => {
    expect(sanji(3).card(sanji(3).find('p1', 'characters', ID)).keywords).toContain('Rush');
    expect(canAttack(sanji(3))).toBe(true);
  });

  it('with 1 or 0 DON!! given it has no [Rush] and cannot attack the turn it was played', () => {
    for (const n of [0, 1]) {
      const g = sanji(n);
      expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Rush');
      expect(canAttack(g)).toBe(false);
    }
  });

  it('Q4: a rested Sanji cannot attack even with [Rush]', () => {
    expect(canAttack(sanji(2, true))).toBe(false);
  });
});
