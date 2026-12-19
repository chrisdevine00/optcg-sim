/** ST02-003 Urouge. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

const ID = 'ST02-003';
const urouge = (don: number, others: number, turn: 'p1' | 'p2' = 'p1') =>
  game(
    {
      leader: PLAIN_PURPLE,
      characters: [{ card: ID, don }, ...Array.from({ length: others }, () => V.c1)],
      costArea: { active: 7, rested: 0 },
    },
    { leader: PLAIN_BLUE },
    turn === 'p2' ? { turn: 4, activePlayer: 'p2' } : {},
  );
const pw = (g: ReturnType<typeof urouge>) => g.power(g.find('p1', 'characters', ID));

describe('ST02-003 Urouge', () => {
  it('[DON!! x1]: with 3 Characters (Q17: himself counts) and a DON!! given he gains +2000', () => {
    expect(pw(urouge(1, 2))).toBe(3000 + 1000 + 2000);
  });

  it('with only 2 Characters it does not apply', () => {
    expect(pw(urouge(1, 1))).toBe(3000 + 1000);
  });

  it('with no DON!! given it does not apply even with 3 Characters', () => {
    expect(pw(urouge(0, 2))).toBe(3000);
  });

  it("Q18: it applies during the opponent's turn too", () => {
    expect(pw(urouge(1, 2, 'p2'))).toBe(3000 + 2000);
  });

  it('Q16: read continuously: dropping to 2 Characters removes the bonus', () => {
    const g = urouge(1, 2);
    expect(pw(g)).toBe(6000);
    const other = g.find('p1', 'characters', V.c1);
    g.state = applyOp(g.state, { op: 'ko', card: other, by: 'p2' }).state;
    expect(pw(g)).toBe(4000);
  });

  it('Q16: power is read at the Damage Step: dropping to 2 Characters during the Counter Step loses the +2000', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [{ card: ID, don: 1 }, V.c1, V.c2],
        costArea: { active: 7, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [{ card: V.c3, rested: true }] },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', ID),
      target: g.find('p2', 'characters', V.c3),
    });
    g.act({ type: 'block', blocker: null });
    g.state = applyOp(g.state, {
      op: 'ko',
      card: g.find('p1', 'characters', V.c1),
      by: 'p2',
    }).state;
    g.act({ type: 'endCounter' });
    // 3000 + 1000 (DON!!) = 4000 against 5000: the attack fails, the defender survives.
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});
