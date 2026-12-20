/**
 * ST03-009 Donquixote Doflamingo (Character, Blue, cost 7, 7000, {Donquixote Pirates}/{The Seven Warlords of the Sea}).
 * "[On Play] Return up to 1 Character with a cost of 7 or less to the owner's hand."
 * Official Q&A (ledger Q46): this Character or one of my other Characters may be returned.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  VN,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST03-009';

describe('ST03-009 Donquixote Doflamingo', () => {
  it('offers Characters with cost 7 or less (7 is the boundary) and not cost 8', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c7, VN.c8, VN.c1] });
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toContain(VN.c7);
    expect(offered(g)).toContain(VN.c1);
    expect(offered(g)).not.toContain(VN.c8);
  });

  it('returns the chosen opponent Character to its owner’s hand', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c7, VN.c1] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c7)]);
    expect(hand(g, 'p2')).toEqual([VN.c7]);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('(Q46) one of my own other Characters may be returned to my hand', () => {
    const g = pos({ hand: [U], characters: [VN.c4] }, { characters: [VN.c1] });
    playFromHand(g, U);
    expect(offered(g)).toContain(VN.c4);
    choose(g, [at(g, 'p1', 'characters', VN.c4)]);
    expect(hand(g, 'p1')).toEqual([VN.c4]);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('(Q46) Doflamingo himself (cost 7) may be returned to my hand', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c1] });
    playFromHand(g, U);
    expect(offered(g)).toContain(U);
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([U]);
  });

  it('"up to 1": may return nothing', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] });
    playFromHand(g, U);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('returns only 1 Character even when several qualify', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3, VN.c4, VN.c5] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(hand(g, 'p2')).toHaveLength(1);
  });

  it('a Character with cost above 7 only: only Doflamingo himself can be chosen', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c8, VN.c10] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([U]);
  });

  it('a returned Character can be replayed: it is a fresh card in hand', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c2] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(hand(g, 'p2')).toEqual([VN.c2]);
    expect(g.zone('p2', 'trash')).toHaveLength(0);
  });
});
