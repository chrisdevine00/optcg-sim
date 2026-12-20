/**
 * ST05-006 Gild Tesoro (Character, Purple, cost 5, 6000, {FILM}/{Grantesoro}).
 * "[When Attacking] DON!! −2: Draw 2 cards."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  decline,
  deck,
  donOf,
  FILM,
  hand,
  kind,
  NF,
  payCost,
  pos,
  run,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST05-006';
const DECK = [FILM.p4000, NF.p5000, NF.p4000, NF.p3000];
const game = (p1: Record<string, unknown> = {}) => {
  const g = pos({ characters: [U], deck: DECK, ...p1 }, {});
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
  return g;
};

describe('ST05-006 Gild Tesoro', () => {
  it('[When Attacking]: pay DON!! −2 and draw 2 cards', () => {
    const g = game();
    expect(kind(g)).toBe('optional');
    payCost(g, 2);
    expect(hand(g).sort()).toEqual([FILM.p4000, NF.p5000].sort());
    expect(deck(g)).toHaveLength(2);
    expect(donOf(g, 'p1')).toMatchObject({ active: 8, deck: 2 });
  });

  it('draws exactly 2, in deck order', () => {
    const g = game();
    payCost(g, 2);
    expect(hand(g)).toHaveLength(2);
    expect(deck(g)).toEqual([NF.p4000, NF.p3000]);
  });

  it('the DON!! cost may be declined: nothing is drawn', () => {
    const g = game();
    decline(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(4);
    expect(donOf(g, 'p1').deck).toBe(0);
  });

  it('with only 1 DON!! on the field the cost cannot be paid: nothing is drawn', () => {
    const g = game({ costArea: { active: 1, rested: 0 } });
    run(g, { say: 'no' });
    expect(hand(g)).toEqual([]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, deck: 9 });
  });

  it('DON!! −2 may return rested DON!!', () => {
    const g = game({ costArea: { active: 0, rested: 4 } });
    payCost(g, 2, 'costRested');
    expect(hand(g)).toHaveLength(2);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 2, deck: 8 });
  });

  it('the effect is only for attacking: a Tesoro that does not attack draws nothing', () => {
    const g = pos({ characters: [U], deck: DECK }, {});
    expect(hand(g)).toEqual([]);
  });
});
