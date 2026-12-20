/** P-036 Monkey.D.Luffy. QA-PROMO Q20, Q21. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  canPick,
  decline,
  expectDecision,
  finishBattle,
  hand,
  mk,
  none,
  option,
  pick,
  V,
} from './helpers-st0109g7.ts';

const ID = 'P-036';
const start = (life = [V.c1, V.c2, V.c3]) => {
  const g = mk({ characters: [ID], life });
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  return g;
};
const me = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('P-036 Monkey.D.Luffy', () => {
  it('Q20: [When Attacking] add 1 Life card from the top: this Character and up to 1 of your Leader both gain +1000 power', () => {
    const g = start();
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.life('p1')).toBe(2);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.leader('p1')]);
    expect(g.power(me(g))).toBe(5000);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('may take the bottom Life card instead', () => {
    const g = start();
    accept(g);
    option(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('Q21: the cost cannot be paid without giving this Character +1000: the self bonus is not optional ("up to 1" only covers the Leader)', () => {
    const g = start();
    accept(g);
    option(g, 'top');
    none(g); // the Leader may be skipped
    expect(g.power(me(g))).toBe(5000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the cost may be declined: no Life is added and no bonus is given', () => {
    const g = start();
    decline(g);
    expect(g.life('p1')).toBe(3);
    expect(g.power(me(g))).toBe(4000);
    expectDecision(g, 'block', 'p2');
  });

  it('the bonus lasts this turn only', () => {
    const g = start();
    accept(g);
    option(g, 'top');
    pick(g, [g.leader('p1')]);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(me(g))).toBe(4000);
  });

  it('with no Life cards the cost cannot be paid: nothing is asked', () => {
    const g = start([]);
    expectDecision(g, 'block', 'p2');
    expect(g.power(me(g))).toBe(4000);
  });
});
