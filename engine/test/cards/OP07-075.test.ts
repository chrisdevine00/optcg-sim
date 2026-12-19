/** OP07-075 Slow-Slow Beam. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, game, none, payDon, pick, trash } from './helpers.ts';
import { counterStep, useCounter } from './helpers-luffyace.ts';
import { FOXY_L, V } from './helpers-op07g3.ts';
import { applyOp, withAbilities } from '../../src/testing.ts';

const ID = 'OP07-075';
const start = () => {
  const g = counterStep(
    { leader: FOXY_L, hand: [ID], costArea: { active: 3, rested: 0 } },
    { characters: [V.c5] },
  );
  g.state = withAbilities(g.state, FOXY_L, []);
  return g;
};
void game;
void applyOp;

describe('OP07-075 Slow-Slow Beam', () => {
  it("[Counter] DON!! -1: gives up to 1 each of the opponent's Leader and Character -2000 power", () => {
    const g = start();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.leader('p2')]);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.power(g.leader('p2'))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(5000);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(don(g, 'p1').deck).toBe(8);
  });

  it('either pick may be left empty ("up to 1" each)', () => {
    const g = start();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    none(g);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(5000);
  });

  it('the DON!! -1 is optional: declining it leaves the powers alone', () => {
    const g = start();
    useCounter(g, ID);
    decline(g);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(don(g, 'p1').deck).toBe(7);
  });
});
