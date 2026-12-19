/**
 * OP03-034 Buchi (Green Character, cost 4, 5000, Counter +1000, {East Blue}/{Black Cat Pirates}, Slash).
 * "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  charsOf,
  choose,
  chooseNone,
  donOf,
  kind,
  LD3,
  offeredCards,
  OPP,
  playFromHand,
  pos,
  restedC,
  trashOf,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-034';

describe('OP03-034 Buchi', () => {
  it('K.O.s a rested opposing Character with cost 2 or less; costs 4', () => {
    const g = pos({ hand: [X] }, { characters: [restedC(OPP.c2)] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c2)]);
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(trashOf(g, 'p2')).toEqual([OPP.c2]);
    expect(donOf(g, 'p1')).toEqual({ active: 6, rested: 4 });
  });

  it('"2 or less" is inclusive and a rested cost-3 Character is not offered', () => {
    const g = pos({ hand: [X] }, { characters: [restedC(OPP.c2), restedC(OPP.c3)] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c2]);
    chooseNone(g);
  });

  it('only rested Characters: an active cost-1 Character is not offered', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c1, restedC(OPP.c2)] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c2]);
    chooseNone(g);
  });

  it('"up to 1": only one of two eligible Characters is K.O.’d', () => {
    const g = pos({ hand: [X] }, { characters: [restedC(OPP.c1), restedC(OPP.c2)] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]);
    expect(charsOf(g, 'p2')).toEqual([OPP.c2]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = pos({ hand: [X] }, { characters: [restedC(OPP.c1)] });
    playFromHand(g, X);
    chooseNone(g);
    expect(charsOf(g, 'p2')).toEqual([OPP.c1]);
  });

  it('no Leader condition: works with a Leader that is not East Blue', () => {
    const g = pos({ leader: LD3.luffy, hand: [X] }, { characters: [restedC(OPP.c1)] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]);
    expect(charsOf(g, 'p2')).toEqual([]);
  });

  it('my own rested Characters are never offered', () => {
    const g = pos({ hand: [X], characters: [restedC(OPP.c1)] }, { characters: [restedC(OPP.c2)] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c2]);
    chooseNone(g);
  });

  it('with no opposing rested Character nothing is K.O.’d and play continues', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c1] });
    playFromHand(g, X);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
    expect(charsOf(g, 'p2')).toEqual([OPP.c1]);
  });
});
