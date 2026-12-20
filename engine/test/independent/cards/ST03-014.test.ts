/**
 * ST03-014 Marshall.D.Teach (Character, Blue, cost 4, 4000, Counter +1000, {Blackbeard Pirates}/{The Seven Warlords of the Sea}).
 * "[On Play] Return up to 1 Character with a cost of 3 or less to the owner's hand."
 * Official Q&A (ledger Q49): one of my own Characters may be returned.
 */
import { describe, expect, it } from 'vitest';
import {
  activeDon,
  at,
  chars,
  choose,
  chooseNone,
  donField,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  restedDon,
  VN,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST03-014';

describe('ST03-014 Marshall.D.Teach', () => {
  it('offers Characters with cost 3 or less (3 is the boundary), not cost 4', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3, VN.c4, VN.c1] });
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c3].sort());
  });

  it('returns the chosen opponent Character to its owner’s hand', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3, VN.c1] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(hand(g, 'p2')).toEqual([VN.c3]);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
  });

  it('(Q49) may return one of my own Characters to my hand', () => {
    const g = pos({ hand: [U], characters: [VN.c2] }, { characters: [VN.c4] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c2]);
    choose(g, [at(g, 'p1', 'characters', VN.c2)]);
    expect(hand(g, 'p1')).toEqual([VN.c2]);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('Teach himself (cost 4) is not a legal target', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c5] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([]);
  });

  it('"up to 1": may return nothing', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] });
    playFromHand(g, U);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('returns only 1 Character even if several qualify', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c1, VN.c2, VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('a returned Character with a DON!! card given: the 2 DON!! return to the owner’s cost area, rested', () => {
    const g = pos(
      { hand: [U] },
      { characters: [{ card: VN.c2, don: 2 }], costArea: { active: 5, rested: 0 } },
    );
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(hand(g, 'p2')).toEqual([VN.c2]);
    expect(donField(g, 'p2')).toBe(7);
    expect(restedDon(g, 'p2')).toBe(2);
    expect(activeDon(g, 'p2')).toBe(5);
  });
});
