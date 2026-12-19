/**
 * OP03-024 Gin (Green Character, cost 4, 5000, Counter +1000, {Krieg Pirates}/{East Blue}).
 * "[On Play] If your Leader has the [East Blue] type, rest up to 2 of your opponent's Characters
 * with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  choose,
  chooseNone,
  donOf,
  EB,
  isRest,
  kind,
  LD3,
  offeredCards,
  OPP,
  playFromHand,
  pos,
  restedC,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-024';

describe('OP03-024 Gin', () => {
  it('East Blue Leader: rests 2 opposing Characters with cost 4 or less', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c4, OPP.c2] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c4), at(g, 'p2', 'characters', OPP.c2)]);
    expect(isRest(g, 'p2', OPP.c4)).toBe(true);
    expect(isRest(g, 'p2', OPP.c2)).toBe(true);
    expect(donOf(g, 'p1')).toEqual({ active: 6, rested: 4 });
  });

  it('"cost of 4 or less" is inclusive; a cost-5 Character is not offered', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c4, OPP.c5] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c4]);
    chooseNone(g);
  });

  it('"up to 2": only two of three eligible Characters are rested', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c1, OPP.c2, OPP.c3] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1), at(g, 'p2', 'characters', OPP.c2)]);
    expect(isRest(g, 'p2', OPP.c3)).toBe(false);
    expect(kind(g)).toBe('main');
  });

  it('"up to 2": one is enough, and none is allowed', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c1, OPP.c2] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c2)]);
    expect(isRest(g, 'p2', OPP.c2)).toBe(true);
    expect(isRest(g, 'p2', OPP.c1)).toBe(false);
    const h = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c1] });
    playFromHand(h, X);
    chooseNone(h);
    expect(isRest(h, 'p2', OPP.c1)).toBe(false);
  });

  it('a Leader without the East Blue type: nothing happens', () => {
    const g = pos({ leader: LD3.kid, hand: [X] }, { characters: [OPP.c1] });
    playFromHand(g, X);
    if (kind(g) === 'choose') chooseNone(g);
    expect(isRest(g, 'p2', OPP.c1)).toBe(false);
    expect(kind(g)).toBe('main');
  });

  it('works with another East Blue Leader (Nami OP03-040)', () => {
    const g = pos({ leader: LD3.nami, hand: [X] }, { characters: [OPP.c3] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c3)]);
    expect(isRest(g, 'p2', OPP.c3)).toBe(true);
  });

  it('only the opponent’s Characters are offered: not my own, not either Leader', () => {
    const g = pos({ leader: LD3.kuro, hand: [X], characters: [EB.c2] }, { characters: [OPP.c3] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c3]);
    chooseNone(g);
  });

  it('an East Blue Character on my field does not substitute for an East Blue Leader', () => {
    const g = pos({ leader: LD3.kid, hand: [X], characters: [EB.c2] }, { characters: [OPP.c1] });
    playFromHand(g, X);
    if (kind(g) === 'choose') chooseNone(g);
    expect(isRest(g, 'p2', OPP.c1)).toBe(false);
  });

  it('an already rested Character stays rested and Gin itself enters active', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [restedC(OPP.c1)] });
    playFromHand(g, X);
    if (kind(g) === 'choose') chooseNone(g);
    expect(isRest(g, 'p2', OPP.c1)).toBe(true);
    expect(isRest(g, 'p1', X)).toBe(false);
  });
});
