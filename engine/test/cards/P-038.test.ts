/** P-038 Trafalgar Law. Audit R12: the cost needs an active Leader. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import {
  accept,
  canPick,
  dec,
  decline,
  expectDecision,
  mk,
  none,
  pick,
  play,
  V,
} from './helpers-st0109g7.ts';

const ID = 'P-038';
const start = () => {
  const g = mk({ hand: [ID] }, { characters: [V.c1, V.c2] }); // cost 1, cost 2
  play(g, ID);
  return g;
};

describe('P-038 Trafalgar Law', () => {
  it("[On Play] you may rest your 1 Leader: K.O. up to 1 of your opponent's Characters with a cost of 1 or less", () => {
    const g = start();
    accept(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
  });

  it('may be declined: the Leader stays active and nobody is K.O.d', () => {
    const g = start();
    decline(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": the Leader is rested even if nobody is chosen', () => {
    const g = start();
    accept(g);
    none(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('a rested Leader cannot pay the cost: nothing is asked and nobody is K.O.d (audit R12)', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1] });
    g.state = applyOp(g.state, { op: 'rest', card: g.leader('p1') }).state;
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it("only the opponent's Characters count", () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c1] });
    play(g, ID);
    accept(g);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
  });
});
