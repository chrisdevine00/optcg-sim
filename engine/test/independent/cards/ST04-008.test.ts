/**
 * ST04-008 Jack (Character, Purple, cost 3, 4000, Counter +1000, {Animal Kingdom Pirates}).
 * "[On Play] You may trash 1 card from your hand: Add up to 1 DON!! card from your DON!! deck and set it as active."
 * Official Q&A: with no cards in hand the Character can be played but the [On Play] cannot be activated.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  chars,
  decline,
  donOf,
  FILM,
  hand,
  kind,
  NF,
  playFromHand,
  pos,
  run,
  trash,
  accept,
  payWith,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST04-008';
const room = { costArea: { active: 8, rested: 0 } };

describe('ST04-008 Jack', () => {
  it('trashes 1 card from hand and adds 1 active DON!! from the DON!! deck', () => {
    const g = pos({ hand: [U, NF.p3000], ...room });
    playFromHand(g, U);
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', NF.p3000)]);
    run(g);
    expect(trash(g)).toEqual([NF.p3000]);
    expect(hand(g)).toEqual([]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 6, rested: 3, deck: 1 });
  });

  it('the added DON!! is active, not rested', () => {
    const g = pos({ hand: [U, NF.p3000], ...room });
    playFromHand(g, U);
    const before = donOf(g, 'p1');
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', NF.p3000)]);
    run(g);
    const after = donOf(g, 'p1');
    expect(after.active).toBe(before.active + 1);
    expect(after.rested).toBe(before.rested);
  });

  it('the trash cost may be declined: nothing trashed, no DON!! added', () => {
    const g = pos({ hand: [U, NF.p3000], ...room });
    playFromHand(g, U);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(hand(g)).toEqual([NF.p3000]);
    expect(donOf(g, 'p1').deck).toBe(2);
  });

  it('any card may be trashed (a FILM card, not only the same type)', () => {
    const g = pos({ hand: [U, FILM.p4000, NF.p5000], ...room });
    playFromHand(g, U);
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', FILM.p4000)]);
    run(g);
    expect(trash(g)).toEqual([FILM.p4000]);
    expect(hand(g)).toEqual([NF.p5000]);
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('Q&A: with no other card in hand Jack can be played but the [On Play] is not activated', () => {
    const g = pos({ hand: [U], ...room });
    playFromHand(g, U);
    run(g, { say: 'no' });
    expect(chars(g, 'p1')).toEqual([U]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 3, deck: 2 });
    expect(trash(g)).toEqual([]);
  });

  it('only 1 DON!! is added although the DON!! deck holds more', () => {
    const g = pos({ hand: [U, NF.p3000], costArea: { active: 5, rested: 0 } });
    playFromHand(g, U);
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', NF.p3000)]);
    run(g);
    expect(donOf(g, 'p1').deck).toBe(4);
  });

  it('with an empty DON!! deck the trash cost can still be paid and nothing is added', () => {
    const g = pos({ hand: [U, NF.p3000] });
    expect(donOf(g, 'p1').deck).toBe(0);
    playFromHand(g, U);
    if (kind(g) === 'optional') accept(g);
    run(g);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 0, active: 7, rested: 3 });
  });
});
