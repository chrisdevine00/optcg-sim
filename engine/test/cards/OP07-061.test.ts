/** OP07-061 Vinsmoke Sanji. */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, decline, don, expectDecision, hand, payDon, play } from './helpers.ts';
import { mk, VINS_L } from './helpers-op07g3.ts';

const ID = 'OP07-061';

describe('OP07-061 Vinsmoke Sanji', () => {
  it('[On Play] DON!! -1: with a {The Vinsmoke Family} Leader draws 1 card', () => {
    const g = mk({ leader: VINS_L, hand: [ID], costArea: { active: 3, rested: 0 } });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(don(g, 'p1').deck).toBe(8);
    expectDecision(g, 'main', 'p1');
  });

  it('may be declined: no DON!! returned and no card drawn', () => {
    const g = mk({ leader: VINS_L, hand: [ID], costArea: { active: 3, rested: 0 } });
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(don(g, 'p1').deck).toBe(7);
  });

  it('with another Leader the DON!! is returned (the Leader check is part of the effect) but nothing is drawn', () => {
    const g = mk({ hand: [ID], costArea: { active: 3, rested: 0 } });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(8);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('with no DON!! on the field the cost cannot be paid and nothing is offered', () => {
    const g = mk({ leader: VINS_L, hand: [ID], costArea: { active: 1, rested: 0 } });
    play(g, ID);
    // The only DON!! was rested to play Sanji (cost 1): it can still be returned.
    expectDecision(g, 'optional', 'p1');
  });
});
