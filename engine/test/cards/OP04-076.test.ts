/** OP04-076 Weakness...Is an Unforgivable Sin. */
import { describe, expect, it } from 'vitest';
import { accept, addMost, payDon, don, none, pick, V } from './helpers.ts';
import { BW_LEADER, ca, canActivate, counterStep, useCounter } from './helpers-op04g4.ts';
import { damageWith } from './helpers-op04g3.ts';

const ID = 'OP04-076';
const under = (active = 3) =>
  counterStep({ leader: BW_LEADER, hand: [ID], characters: [V.c3], costArea: ca(active) });

describe('OP04-076 Weakness...Is an Unforgivable Sin.', () => {
  it('[Counter] DON!! −1: +1000 power during this turn on the Leader', () => {
    const g = under();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000 + 1000);
    expect(don(g, 'p1').deck).toBe(8);
  });

  it('the boost lasts the whole turn, not just the battle', () => {
    const g = under();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    g.act({ type: 'endCounter' });
    while (g.legal().some((a) => a.type === 'trigger')) g.act({ type: 'trigger', activate: false });
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000 + 1000);
  });

  it('"up to 1": may choose nothing', () => {
    const g = under();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('must not be playable with no DON!! on the field', () => {
    const g = under(0);
    expect(canActivate(g, g.find('p1', 'hand', ID), 'counter')).toBe(false);
  });

  it('[Trigger] add up to 1 DON!! card and set it as active', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: true });
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 0 });
  });
});
