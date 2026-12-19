/** ST10-009 Jean Bart. */
import { describe, expect, it } from 'vitest';
import { accept, addMost, dec, decline, don, option, play } from './helpers.ts';
import { mk, payDon } from './helpers-st1011g1.ts';

const ID = 'ST10-009';

describe('ST10-009 Jean Bart', () => {
  it('[On Play] (1): rest 1 DON!!, then add up to 1 DON!! and set it as active', () => {
    const g = mk({ hand: [ID], costArea: { active: 5, rested: 0 } });
    play(g, ID);
    accept(g);
    payDon(g);
    addMost(g);
    // 4 rested for the cost, 1 rested for the effect, 1 new active: 5 -> 6 on the field.
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 5, deck: 4 });
  });

  it('the (1) cost may be declined: nothing is rested or added', () => {
    const g = mk({ hand: [ID], costArea: { active: 5, rested: 0 } });
    play(g, ID);
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 4, deck: 5 });
  });

  it('with no active DON!! left after paying the cost, the effect is not offered', () => {
    const g = mk({ hand: [ID], costArea: { active: 4, rested: 0 } });
    play(g, ID);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 4, deck: 6 });
  });

  it('"up to 1": the DON!! may be left in the DON!! deck after the cost was paid', () => {
    const g = mk({ hand: [ID], costArea: { active: 5, rested: 0 } });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(dec(g)!.options!.map((o) => o.label)).toEqual(['1 DON!!', 'None']);
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 5, deck: 5 });
  });
});
