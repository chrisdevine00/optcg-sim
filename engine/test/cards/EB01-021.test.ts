/** EB01-021 Hannyabal (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, addMost, decline, dec, don, expectDecision, hand, V } from './helpers.ts';
import { IMPEL, ids, mk } from './helpers-eb01g1.ts';

const ID = 'EB01-021';

describe('EB01-021 Hannyabal', () => {
  const start = (chars: string[], costArea = { active: 3, rested: 2 }, donDeck?: number) =>
    mk({ leader: ID, characters: chars, costArea, ...(donDeck === undefined ? {} : { donDeck }) });

  it('[End of Your Turn]: return an {Impel Down} Character of cost 2 or more to the hand: add 1 DON!! from the DON!! deck, active', () => {
    const g = start([IMPEL.c4]);
    g.act({ type: 'endTurn' });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    addMost(g); // "up to 1": the count is asked
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([IMPEL.c4]);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 2, deck: 4 });
  });

  it('boundary: an {Impel Down} Character of cost 1 is not eligible (no offer)', () => {
    const g = start([IMPEL.c1]);
    g.act({ type: 'endTurn' });
    expect(dec(g)?.kind).not.toBe('optional');
    expect(ids(g, 'p1', 'characters')).toEqual([IMPEL.c1]);
  });

  it('a Character that is not {Impel Down} is not eligible', () => {
    const g = start([V.c4]);
    g.act({ type: 'endTurn' });
    expect(dec(g)?.kind).not.toBe('optional');
    expect(ids(g, 'p1', 'characters')).toEqual([V.c4]);
  });

  it('may be declined: nothing returns, no DON!! is added', () => {
    const g = start([IMPEL.c5]);
    g.act({ type: 'endTurn' });
    decline(g);
    expect(ids(g, 'p1', 'characters')).toEqual([IMPEL.c5]);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
  });

  it('QA-EB01 EB01-021: with no DON!! in the DON!! deck the cost can still be paid (the Character returns, nothing is added)', () => {
    const g = start([IMPEL.c4], { active: 5, rested: 5 }, 0);
    g.act({ type: 'endTurn' });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(hand(g, 'p1')).toEqual([IMPEL.c4]);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 5, deck: 0 });
  });
});
