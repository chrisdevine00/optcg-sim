/** OP02-089 Judgment of Hell. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  dec,
  don,
  endCounter,
  expectDecision,
  none,
  payDon,
  pick,
  V,
} from './helpers.ts';
import { counterStep, useCounter } from './helpers-luffyace.ts';
import { triggerWith } from './helpers-op02g4.ts';

const ID = 'OP02-089';
const start = () =>
  counterStep(
    { leader: 'ST04-001', hand: [ID], costArea: { active: 3, rested: 0 } },
    { characters: [V.c3] },
  );
const atk = (g: ReturnType<typeof start>) => g.find('p2', 'characters', V.c7);
const other = (g: ReturnType<typeof start>) => g.find('p2', 'characters', V.c3);

describe('OP02-089 Judgment of Hell', () => {
  it('[Counter] DON!! -1: gives 1 Leader and 1 Character -3000 power this turn (QA-OP02 Q62)', () => {
    const g = start();
    const lp = g.power(g.leader('p2'))!;
    useCounter(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(8);
    pick(g, [g.leader('p2'), atk(g)]);
    expect(g.power(g.leader('p2'))).toBe(lp - 3000);
    expect(g.power(atk(g))).toBe(6000);
    expect(g.power(other(g))).toBe(5000);
  });

  it('may choose 2 Characters (QA-OP02 Q63)', () => {
    const g = start();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    pick(g, [atk(g), other(g)]);
    expect(g.power(atk(g))).toBe(6000);
    expect(g.power(other(g))).toBe(2000);
  });

  it('cannot choose 1 Character twice for -6000 (QA-OP02 Q64)', () => {
    const g = start();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    const first = g.legal().find((a) => a.type === 'pick' && a.choice === atk(g))!;
    g.act(first);
    expect(g.legal().some((a) => a.type === 'pick' && a.choice === atk(g))).toBe(false);
    g.act({ type: 'done' });
    expect(g.power(atk(g))).toBe(6000);
  });

  it('"up to": may choose just 1, or none', () => {
    const g = start();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    pick(g, [other(g)]);
    expect(g.power(other(g))).toBe(2000);
    expect(g.power(atk(g))).toBe(9000);
    const h = start();
    useCounter(h, ID);
    accept(h);
    payDon(h);
    none(h);
    expect(h.power(atk(h))).toBe(9000);
  });

  it('declining the DON!! -1 changes nothing', () => {
    const g = start();
    useCounter(g, ID);
    decline(g);
    expect(g.power(atk(g))).toBe(9000);
    expect(dec(g)?.kind).toBe('counter');
    endCounter(g);
  });

  it('[Trigger] with 6 or more opposing DON!!: the opponent returns 1 (QA-OP02 Q66: they choose)', () => {
    const g = triggerWith(ID, 5, {}, 0, 1);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p2');
    payDon(g);
    expect(don(g, 'p2').deck).toBe(5);
  });

  it('[Trigger] a DON!! given to their Leader may be returned (QA-OP02 Q65)', () => {
    const g = triggerWith(ID, 5, {}, 1);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p2');
    const given = g
      .legal()
      .find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
    expect(given).toBeDefined();
    payDon(g);
    expect(don(g, 'p2').active + don(g, 'p2').rested + don(g, 'p2').given).toBe(5);
  });

  it('[Trigger] with 5 or fewer opposing DON!! nothing is returned', () => {
    const g = triggerWith(ID, 5);
    g.act({ type: 'trigger', activate: true });
    expect(don(g, 'p2')).toMatchObject({ active: 5, deck: 5 });
    expect(dec(g)?.kind).not.toBe('choose');
  });
});
