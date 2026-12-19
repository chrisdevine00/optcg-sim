/** OP01-001 Roronoa Zoro (Leader). */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { mk, OPP } from './helpers-a09g1.ts';

const ID = 'OP01-001';
const start = (don: number, extra: object = {}) =>
  mk(
    { leader: { card: ID, don }, characters: [V.c1, V.c2], costArea: { active: 5, rested: 0 } },
    { characters: [V.c1] },
    extra,
  );

describe('OP01-001 Roronoa Zoro', () => {
  it('[DON!! x1] [Your Turn]: all your Characters gain +1000 power', () => {
    const g = start(1);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(4000);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(5000);
  });

  it('QA-OP01 Q1: with 2 DON!! given it is still +1000', () => {
    const g = start(2);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(4000);
  });

  it('QA-OP01 Q2: a Character played later gains it too', () => {
    const g = mk({
      leader: { card: ID, don: 1 },
      hand: [V.c1],
      costArea: { active: 5, rested: 0 },
    });
    g.act({ type: 'playCard', card: g.find('p1', 'hand', V.c1) });
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(4000);
  });

  it('with no DON!! given nothing is added', () => {
    const g = start(0);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
  });

  it("does not touch the Leader, the opponent's Characters, or the opponent's turn", () => {
    const g = start(1);
    expect(g.power(g.leader('p1'))).toBe(6000); // 5000 + 1 DON!! given
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(3000);
    const t = start(1, OPP);
    expect(t.power(t.find('p1', 'characters', V.c1))).toBe(3000);
  });
});
