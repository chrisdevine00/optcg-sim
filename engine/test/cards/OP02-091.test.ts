/** OP02-091 Venom Road. */
import { describe, expect, it } from 'vitest';
import { addMost, dec, don, expectDecision, option, payDon, play } from './helpers.ts';
import { dn, mk } from './helpers-op06g3.ts';
import { triggerWith } from './helpers-op02g4.ts';

const ID = 'OP02-091';

describe('OP02-091 Venom Road', () => {
  it('[Main]: adds 1 DON!! from the DON!! deck and sets it as active', () => {
    const g = mk({ hand: [ID], costArea: dn(5) });
    play(g, ID);
    addMost(g);
    // The Event costs 3 (rested); the added DON!! is active.
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 3 });
  });

  it('"up to 1": may add none', () => {
    const g = mk({ hand: [ID], costArea: dn(5) });
    play(g, ID);
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 3 });
    expectDecision(g, 'main', 'p1');
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = mk({ hand: [ID], costArea: dn(10) });
    play(g, ID);
    expect(don(g, 'p1')).toMatchObject({ active: 7, rested: 3, deck: 0 });
  });

  it('[Trigger] with 6 or more opposing DON!!: the opponent returns 1 and chooses which (QA-OP02 Q69, Q70)', () => {
    const g = triggerWith(ID, 5, {}, 0, 1);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p2');
    payDon(g);
    expect(don(g, 'p2').deck).toBe(5);
  });

  it('[Trigger] a DON!! given to their Leader may be returned (QA-OP02 Q69)', () => {
    const g = triggerWith(ID, 5, {}, 1);
    g.act({ type: 'trigger', activate: true });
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
