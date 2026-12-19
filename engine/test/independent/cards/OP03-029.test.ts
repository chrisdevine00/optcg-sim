/**
 * OP03-029 Chew (Green Character, cost 4, 3000, Counter +1000, {Fish-Man}/{Arlong Pirates}/{East Blue}).
 * "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less."
 * "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  charsOf,
  choose,
  chooseNone,
  donOf,
  kind,
  LD3,
  offeredCards,
  OPP,
  p2Swing,
  passBlock,
  playFromHand,
  pos,
  restedC,
  trashOf,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-029';

describe('OP03-029 Chew', () => {
  it('K.O.s a rested opposing Character with cost 4 or less; costs 4', () => {
    const g = pos({ hand: [X] }, { characters: [restedC(OPP.c4)] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c4)]);
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(trashOf(g, 'p2')).toEqual([OPP.c4]);
    expect(donOf(g, 'p1')).toEqual({ active: 6, rested: 4 });
  });

  it('works without an East Blue Leader (no condition on the Leader)', () => {
    const g = pos({ leader: LD3.luffy, hand: [X] }, { characters: [restedC(OPP.c1)] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]);
    expect(charsOf(g, 'p2')).toEqual([]);
  });

  it('only rested Characters: an active one is not offered', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c2, restedC(OPP.c3)] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c3]);
    chooseNone(g);
  });

  it('a rested Character with cost 5 is not offered', () => {
    const g = pos({ hand: [X] }, { characters: [restedC(OPP.c5)] });
    playFromHand(g, X);
    if (kind(g) === 'choose') {
      expect(offeredCards(g)).toEqual([]);
      chooseNone(g);
    }
    expect(charsOf(g, 'p2')).toEqual([OPP.c5]);
  });

  it('"up to 1": only one of two eligible Characters is K.O.’d', () => {
    const g = pos({ hand: [X] }, { characters: [restedC(OPP.c2), restedC(OPP.c3)] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c3)]);
    expect(charsOf(g, 'p2')).toEqual([OPP.c2]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = pos({ hand: [X] }, { characters: [restedC(OPP.c2)] });
    playFromHand(g, X);
    chooseNone(g);
    expect(charsOf(g, 'p2')).toEqual([OPP.c2]);
  });

  it('only opposing Characters: my own rested Character is not offered', () => {
    const g = pos({ hand: [X], characters: [restedC(OPP.c1)] }, { characters: [restedC(OPP.c2)] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c2]);
    chooseNone(g);
  });

  it('with no eligible target the effect does nothing and play continues', () => {
    const g = pos({ hand: [X] }, {});
    playFromHand(g, X);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
    expect(charsOf(g, 'p1')).toEqual([X]);
  });

  it('[Trigger]: Play this card, then its [On Play] K.O.s a rested Character', () => {
    const g = pos({ life: [X, OPP.c1, OPP.c1] }, { characters: [OPP.c5, restedC(OPP.c2)] }, 'p2');
    p2Swing(g, OPP.c5);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(charsOf(g, 'p1')).toEqual([X]);
    choose(g, [at(g, 'p2', 'characters', OPP.c2)]);
    expect(charsOf(g, 'p2')).toEqual([OPP.c5]);
  });
});
