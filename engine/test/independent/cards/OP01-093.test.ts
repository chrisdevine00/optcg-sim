/**
 * OP01-093 Ulti (Purple Character, cost 2, 3000, no Counter, {Animal Kingdom Pirates}).
 * Card text: "[On Play] (1) (You may rest the specified number of DON!! cards in your cost area.): Add up
 * to 1 DON!! card from your DON!! deck and rest it."
 * Q&A: it may be played when the (1) cannot be paid or the Leader is not {Animal Kingdom Pirates}; the
 * effect has no Leader condition.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  activeDonOf,
  atMain,
  C4,
  chars,
  decline,
  donDeckOf,
  kind,
  L4,
  payDon,
  pickNumber,
  playFromHand,
  pos,
  restedDon,
} from './helpers-op01-ind-g4.ts';

const U = C4.ulti;

/** Ulti in hand with 5 active DON!! in the cost area (5 more in the DON!! deck). */
function game(leader: string = L4.kaido, active = 5, rested = 0) {
  const g = pos({ leader, hand: [U], costArea: { active, rested } });
  playFromHand(g, U);
  return g;
}

describe('OP01-093 Ulti', () => {
  it('[On Play] paying (1): adds 1 DON!! from the DON!! deck to the cost area, rested', () => {
    const g = game();
    expect(kind(g)).toBe('optional');
    accept(g);
    payDon(g, 1);
    pickNumber(g, 1);
    expect(donDeckOf(g, 'p1')).toBe(4);
    expect(activeDonOf(g, 'p1')).toBe(2);
    expect(restedDon(g, 'p1')).toBe(4);
  });

  it('declining the cost: no DON!! is added and none is rested beyond the 2 for Ulti', () => {
    const g = game();
    decline(g);
    expect(donDeckOf(g, 'p1')).toBe(5);
    expect(activeDonOf(g, 'p1')).toBe(3);
    expect(restedDon(g, 'p1')).toBe(2);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('the added DON!! is rested, so it is not available to pay for anything this turn', () => {
    const g = game(L4.kaido, 3, 0);
    accept(g);
    payDon(g, 1);
    pickNumber(g, 1);
    expect(activeDonOf(g, 'p1')).toBe(0);
    expect(restedDon(g, 'p1')).toBe(4);
  });

  it('adds exactly 1 DON!!, never more', () => {
    const g = game(L4.kaido, 6, 0);
    accept(g);
    payDon(g, 1);
    pickNumber(g, 1);
    expect(donDeckOf(g, 'p1')).toBe(3);
  });

  it('(Q&A) a Leader that is not {Animal Kingdom Pirates}: the Character is played and the effect still works', () => {
    const g = game(L4.luffy);
    expect(chars(g, 'p1')).toEqual([U]);
    accept(g);
    payDon(g, 1);
    pickNumber(g, 1);
    expect(donDeckOf(g, 'p1')).toBe(4);
  });

  it('(Q&A) played with no DON!! left to pay (1): the Character still arrives and nothing is added', () => {
    const g = game(L4.kaido, 2, 0);
    if (kind(g) === 'optional') decline(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(donDeckOf(g, 'p1')).toBe(8);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('"up to 1": after paying, adding 0 leaves the DON!! deck as it was (the 1 DON!! rested for the cost is spent)', () => {
    const g = game();
    accept(g);
    payDon(g, 1);
    pickNumber(g, 0);
    expect(donDeckOf(g, 'p1')).toBe(5);
    expect(restedDon(g, 'p1')).toBe(3);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('with an empty DON!! deck the cost may be paid or declined and nothing is added', () => {
    const g = pos({ leader: L4.kaido, hand: [U], costArea: { active: 10, rested: 0 }, donDeck: 0 });
    playFromHand(g, U);
    if (kind(g) === 'optional') {
      accept(g);
      payDon(g, 1);
      if (kind(g) === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    }
    expect(donDeckOf(g, 'p1')).toBe(0);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('the opponent’s DON!! is untouched', () => {
    const g = game();
    accept(g);
    payDon(g, 1);
    pickNumber(g, 1);
    expect(donDeckOf(g, 'p2')).toBe(0);
    expect(restedDon(g, 'p2')).toBe(0);
  });

  it('has 3000 power', () => {
    const g = pos({ characters: [U] });
    expect(g.power(g.find('p1', 'characters', U))).toBe(3000);
  });
});
