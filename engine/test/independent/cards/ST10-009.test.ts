/**
 * ST10-009 Jean Bart (Character, Purple, cost 4, 5000, Counter +1000, {Heart Pirates}).
 * "[On Play] (1) (You may rest the specified number of DON!! cards in your cost area.): Add up to 1
 *  DON!! card from your DON!! deck and set it as active."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  addDon,
  atMain,
  chars,
  decline,
  don,
  kind,
  payDon,
  playFromHand,
  pos,
} from './helpers-st10-14-ind-g1.ts';

const U = 'ST10-009';

const game = (active: number, rested = 0, p1: Record<string, unknown> = {}) =>
  pos({ hand: [U], costArea: { active, rested }, ...p1 }, {});

describe('ST10-009 Jean Bart', () => {
  it('paying (1): rests 1 active DON!! and adds 1 active DON!!: 1 more DON!! on the field in total', () => {
    const g = game(6); // DON!! deck 4
    playFromHand(g, U); // 4 rested, 2 active
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 4, deck: 4 });
    accept(g);
    payDon(g, 1); // rest 1 active: 1 active
    addDon(g, 1); // add 1 active: 2 active
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 5, deck: 3 });
  });

  it('the added DON!! is active, not rested', () => {
    const g = game(5);
    playFromHand(g, U); // 1 active left
    accept(g);
    payDon(g, 1);
    expect(don(g, 'p1').active).toBe(0);
    addDon(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 5, deck: 4 });
  });

  it('declining the optional cost: nothing is rested, nothing is added', () => {
    const g = game(6);
    playFromHand(g, U);
    const before = don(g, 'p1');
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(don(g, 'p1')).toEqual(before);
    expect(atMain(g, 'p1')).toBe(true);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('with no active DON!! left after paying the play cost, the (1) cannot be paid: no DON!! is added', () => {
    const g = game(4);
    playFromHand(g, U);
    const before = don(g, 'p1');
    // The engine may ask the optional and offer only "decline", or skip it: either way nothing changes.
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(don(g, 'p1')).toEqual(before);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 4, deck: 6 });
  });

  it('already-rested DON!! cannot pay (1): only active DON!! can be rested', () => {
    const g = game(4, 2); // 6 on the field, 2 rested before; cost 4 uses all 4 active
    playFromHand(g, U);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 6 });
  });

  it('"up to 1": may add none after paying', () => {
    const g = game(6);
    playFromHand(g, U);
    accept(g);
    payDon(g, 1);
    addDon(g, 0);
    expect(don(g, 'p1').deck).toBe(4);
  });
});
