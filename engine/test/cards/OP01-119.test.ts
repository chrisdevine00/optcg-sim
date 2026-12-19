/** OP01-119 Thunder Bagua. */
import { describe, expect, it } from 'vitest';
import { addMost, don, expectDecision, none, option, pick, PURPLE, V } from './helpers.ts';
import { counterStep, useCounter } from './helpers-op08g2.ts';
import { damageWith } from './triggers.ts';

const ID = 'OP01-119';
const life = (n: number) => Array.from({ length: n }, () => PURPLE);
const start = (n: number, extra = {}) =>
  counterStep({
    hand: [ID],
    life: life(n),
    characters: [V.c1],
    costArea: { active: 5, rested: 0 },
    ...extra,
  });

describe('OP01-119 Thunder Bagua', () => {
  it('[Counter] +4000 during this battle, then with 2 or less Life adds 1 rested DON!!', () => {
    const g = start(2);
    useCounter(g, ID);
    const before = don(g, 'p1'); // after the Event's own cost
    pick(g, [g.leader('p1')]);
    addMost(g);
    expect(g.power(g.leader('p1'))).toBe(5000 + 4000);
    expect(don(g, 'p1')).toMatchObject({ rested: before.rested + 1, deck: before.deck - 1 });
  });

  it('with 3 Life cards no DON!! is added', () => {
    const g = start(3);
    useCounter(g, ID);
    const before = don(g, 'p1'); // after the Event's own cost
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(don(g, 'p1')).toMatchObject({ rested: before.rested, deck: before.deck });
    expectDecision(g, 'counter', 'p1');
  });

  it('with 0 Life cards (2 or less) the DON!! is added', () => {
    const g = start(0);
    useCounter(g, ID);
    const before = don(g, 'p1'); // after the Event's own cost
    pick(g, [g.leader('p1')]);
    addMost(g);
    expect(don(g, 'p1').deck).toBe(before.deck - 1);
  });

  it('the Life check is made even when nobody is boosted ("up to 1")', () => {
    const g = start(1);
    useCounter(g, ID);
    const before = don(g, 'p1'); // after the Event's own cost
    none(g);
    addMost(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(don(g, 'p1').deck).toBe(before.deck - 1);
  });

  it('QA-OP01 Q98: usable with an empty DON!! deck (the boost still applies)', () => {
    const g = start(2, { costArea: { active: 10, rested: 0 } });
    expect(don(g, 'p1').deck).toBe(0);
    useCounter(g, ID);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(7000);
  });

  it('"up to 1" of the DON!!: may add none', () => {
    const g = start(2);
    useCounter(g, ID);
    const before = don(g, 'p1'); // after the Event's own cost
    pick(g, [g.leader('p1')]);
    option(g, '0');
    expect(don(g, 'p1').deck).toBe(before.deck);
  });

  it('[Trigger] adds up to 1 DON!! from the DON!! deck as active', () => {
    const g = damageWith(ID, { donDeck: 10 });
    g.act({ type: 'trigger', activate: true });
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 0, deck: 9 });
  });
});
