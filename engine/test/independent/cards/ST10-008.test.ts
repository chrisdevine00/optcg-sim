/**
 * ST10-008 Shachi & Penguin (Character, Purple, cost 4, 5000, Counter +2000, {Heart Pirates}).
 * "[On Play] If you have 3 or less DON!! cards on your field, add up to 2 DON!! cards from your DON!!
 *  deck and rest them."
 *
 * A cost-4 card played from hand needs 4 DON!! in the cost area, which are still on the field
 * afterwards (rested), so the "3 or less" case is reached by playing it for free with ST10-001
 * Trafalgar Law ("DON!! -3 ... play up to 1 Character card with a cost of 4 or less from your hand").
 */
import { describe, expect, it } from 'vitest';
import {
  addDon,
  chars,
  don,
  kind,
  lawPlays,
  onFieldDon,
  playFromHand,
  pos,
  ST10,
  VN,
  atMain,
} from './helpers-st10-14-ind-g1.ts';

const U = 'ST10-008';

/** p1 has Law and Shachi & Penguin in hand with `n` DON!! in the cost area (all active). */
const lawGame = (n: number, p1: Record<string, unknown> = {}) =>
  pos({ leader: ST10.law, hand: [U], costArea: { active: n, rested: 0 }, ...p1 }, {});

describe('ST10-008 Shachi & Penguin', () => {
  it('with exactly 3 DON!! on the field: adds 2 DON!! from the DON!! deck, rested', () => {
    const g = lawGame(6); // Law's DON!! -3 leaves 3 on the field
    lawPlays(g, U);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(onFieldDon(g, 'p1')).toBe(3);
    expect(kind(g)).toBe('choose');
    addDon(g, 2);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2, deck: 5 });
  });

  it('with 4 DON!! on the field (the boundary): nothing is added', () => {
    const g = lawGame(7);
    lawPlays(g, U);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(onFieldDon(g, 'p1')).toBe(4);
    expect(atMain(g, 'p1')).toBe(true);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('with 0 DON!! left on the field after Law: adds 2 (still 3 or less)', () => {
    const g = lawGame(3);
    lawPlays(g, U);
    addDon(g, 2);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 2 });
  });

  it('"up to 2": may add just 1', () => {
    const g = lawGame(6);
    lawPlays(g, U);
    addDon(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
  });

  it('"up to 2": may add none', () => {
    const g = lawGame(6);
    lawPlays(g, U);
    addDon(g, 0);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0, deck: 7 });
  });

  it('played from hand with 10 DON!! (4 rested to pay): 10 on the field, nothing is added', () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 4, deck: 0 });
  });

  it('played from hand with exactly 4 DON!! (all rested to pay): 4 DON!! are still on the field, nothing is added', () => {
    const g = pos({ hand: [U], costArea: { active: 4, rested: 0 } }, {});
    playFromHand(g, U);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 4, deck: 6 });
  });

  it('DON!! given to Characters count as on the field: 3 in the cost area + 4 given is too many', () => {
    const g = pos(
      {
        leader: ST10.law,
        hand: [U],
        costArea: { active: 3, rested: 0 },
        characters: [{ card: VN.c3, don: 4 }],
      },
      {},
    );
    lawPlays(g, U);
    expect(chars(g, 'p1').sort()).toEqual([U, VN.c3].sort());
    // After DON!! -3 (paid from the cost area) 4 given DON!! remain on the field: more than 3.
    expect(onFieldDon(g, 'p1')).toBe(4);
    expect(don(g, 'p1').rested).toBe(0);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('the added DON!! come from the DON!! deck, so the DON!! deck shrinks by exactly what was added', () => {
    const g = lawGame(6);
    lawPlays(g, U);
    const deckBefore = don(g, 'p1').deck;
    addDon(g, 2);
    expect(don(g, 'p1').deck).toBe(deckBefore - 2);
  });
});
