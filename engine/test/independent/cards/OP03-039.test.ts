/**
 * OP03-039 One, Two, Jango (Green Event, cost 1, {East Blue}/{Black Cat Pirates}).
 * "[Main] Rest up to 1 of your opponent's Characters with a cost of 1 or less. Then, up to 1 of your
 * Characters gains +1000 power during this turn."
 * "[Trigger] Rest up to 1 of your opponent's Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  choose,
  chooseNone,
  donOf,
  EB,
  isRest,
  kind,
  offeredCards,
  OPP,
  p2Swing,
  passBlock,
  playFromHand,
  pos,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-039';

describe('OP03-039 One, Two, Jango', () => {
  it('[Main]: rests a cost-1 opposing Character, then one of my Characters gets +1000; costs 1', () => {
    const g = pos({ hand: [X], characters: [OPP.c3] }, { characters: [OPP.c1] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]);
    choose(g, [at(g, 'p1', 'characters', OPP.c3)]);
    expect(isRest(g, 'p2', OPP.c1)).toBe(true);
    expect(g.power(at(g, 'p1', 'characters', OPP.c3))).toBe(6000);
    expect(donOf(g, 'p1')).toEqual({ active: 9, rested: 1 });
  });

  it('"1 or less": a cost-2 Character is not offered', () => {
    const g = pos({ hand: [X], characters: [OPP.c3] }, { characters: [OPP.c1, OPP.c2] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c1]);
    chooseNone(g);
    if (kind(g) === 'choose') chooseNone(g);
  });

  it('the power pick offers only my Characters: not the Leader and not opposing Characters', () => {
    const g = pos({ hand: [X], characters: [OPP.c3] }, { characters: [OPP.c1] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]);
    expect(offeredCards(g)).toEqual([OPP.c3]);
    chooseNone(g);
  });

  it('the +1000 lasts only this turn', () => {
    const g = pos({ hand: [X], characters: [OPP.c3] }, { characters: [OPP.c1] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]);
    choose(g, [at(g, 'p1', 'characters', OPP.c3)]);
    act(g, { type: 'endTurn' });
    expect(g.power(at(g, 'p1', 'characters', OPP.c3))).toBe(5000);
  });

  it('"Then": the +1000 is still given when no Character was rested', () => {
    const g = pos({ hand: [X], characters: [OPP.c3] }, { characters: [OPP.c5] });
    playFromHand(g, X);
    if (kind(g) === 'choose' && offeredCards(g).length === 0) chooseNone(g);
    choose(g, [at(g, 'p1', 'characters', OPP.c3)]);
    expect(g.power(at(g, 'p1', 'characters', OPP.c3))).toBe(6000);
  });

  it('"up to 1": the rest may be skipped and the boost still chosen, or both skipped', () => {
    const g = pos({ hand: [X], characters: [OPP.c3] }, { characters: [OPP.c1] });
    playFromHand(g, X);
    chooseNone(g);
    chooseNone(g);
    expect(isRest(g, 'p2', OPP.c1)).toBe(false);
    expect(g.power(at(g, 'p1', 'characters', OPP.c3))).toBe(5000);
  });

  it('only one of two Characters is boosted', () => {
    const g = pos({ hand: [X], characters: [OPP.c3, EB.c2] }, { characters: [OPP.c1] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]);
    choose(g, [at(g, 'p1', 'characters', EB.c2)]);
    expect(g.power(at(g, 'p1', 'characters', EB.c2))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', OPP.c3))).toBe(5000);
  });

  it('it has no [Counter] effect: it cannot be used in the Counter Step', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c5] }, 'p2');
    p2Swing(g, OPP.c5);
    passBlock(g);
    expect(
      g
        .legal()
        .some(
          (a) =>
            (a.type === 'counter' || a.type === 'activate') && a.card === at(g, 'p1', 'hand', X),
        ),
    ).toBe(false);
  });

  it('[Trigger]: rests 1 opposing Character with cost 4 or less; a cost-5 Character is not offered', () => {
    const g = pos({ life: [X, OPP.c1, OPP.c1] }, { characters: [OPP.c4, OPP.c5, OPP.c6] }, 'p2');
    p2Swing(g, OPP.c6);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(offeredCards(g)).toEqual([OPP.c4]);
    choose(g, [at(g, 'p2', 'characters', OPP.c4)]);
    expect(isRest(g, 'p2', OPP.c4)).toBe(true);
    expect(kind(g)).not.toBe('choose');
  });
});
