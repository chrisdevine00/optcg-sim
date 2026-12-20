/**
 * ST05-002 Ain (Character, Purple, cost 4, 5000, {FILM}/{Neo Navy}).
 * "[On Play] Add up to 1 DON!! card from your DON!! deck and rest it."
 */
import { describe, expect, it } from 'vitest';
import { donOf, kind, playFromHand, pos, run, chars } from './helpers-st0109-ind-g3.ts';

const U = 'ST05-002';

describe('ST05-002 Ain', () => {
  it('[On Play]: adds 1 DON!! from the DON!! deck, rested', () => {
    const g = pos({ hand: [U], costArea: { active: 8, rested: 0 } });
    playFromHand(g, U);
    run(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 5, deck: 1 });
  });

  it('"up to 1": only 1 DON!! is added although the DON!! deck holds more', () => {
    const g = pos({ hand: [U], costArea: { active: 4, rested: 0 } });
    playFromHand(g, U);
    run(g);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 5, deck: 5 });
  });

  it('the added DON!! is rested, not active', () => {
    const g = pos({ hand: [U], costArea: { active: 8, rested: 0 } });
    playFromHand(g, U);
    const before = donOf(g, 'p1');
    run(g);
    const after = donOf(g, 'p1');
    expect(after.active).toBe(before.active);
    expect(after.rested).toBe(before.rested + 1);
  });

  it('with 1 DON!! left in the DON!! deck, that DON!! is added', () => {
    const g = pos({ hand: [U], costArea: { active: 9, rested: 0 } });
    playFromHand(g, U);
    run(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 5, deck: 0 });
  });

  it('with an empty DON!! deck nothing is added and Ain is still played', () => {
    const g = pos({ hand: [U] });
    playFromHand(g, U);
    run(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 6, rested: 4, deck: 0 });
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('has no effect for an Ain already on the field', () => {
    const g = pos({ characters: [U], costArea: { active: 8, rested: 0 } });
    expect(kind(g)).toBe('main');
    expect(donOf(g, 'p1').deck).toBe(2);
  });
});
