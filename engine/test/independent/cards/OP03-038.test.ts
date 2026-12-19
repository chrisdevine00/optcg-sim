/**
 * OP03-038 Deathly Poison Gas Bomb MH5 (Green Event, cost 1, {East Blue}/{Krieg Pirates}).
 * "[Main] Rest up to 2 of your opponent's Characters with a cost of 2 or less."
 * "[Trigger] Rest up to 1 of your opponent's Characters with a cost of 5 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  choose,
  chooseNone,
  donOf,
  isRest,
  kind,
  offeredCards,
  OPP,
  p2Swing,
  passBlock,
  playFromHand,
  pos,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-038';

describe('OP03-038 Deathly Poison Gas Bomb MH5', () => {
  it('[Main]: rests 2 opposing Characters with cost 2 or less; costs 1', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c1, OPP.c2] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1), at(g, 'p2', 'characters', OPP.c2)]);
    expect(isRest(g, 'p2', OPP.c1)).toBe(true);
    expect(isRest(g, 'p2', OPP.c2)).toBe(true);
    expect(donOf(g, 'p1')).toEqual({ active: 9, rested: 1 });
  });

  it('"2 or less" is inclusive and a cost-3 Character is not offered', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c2, OPP.c3] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c2]);
    chooseNone(g);
  });

  it('"up to 2": only two of three eligible Characters are rested', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c1, OPP.c2, 'OP03-023'] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1), at(g, 'p2', 'characters', OPP.c2)]);
    expect(isRest(g, 'p2', 'OP03-023')).toBe(false);
    expect(kind(g)).toBe('main');
  });

  it('"up to 2": one or none is allowed', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c1, OPP.c2] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c2)]);
    expect(isRest(g, 'p2', OPP.c2)).toBe(true);
    expect(isRest(g, 'p2', OPP.c1)).toBe(false);
    const h = pos({ hand: [X] }, { characters: [OPP.c1] });
    playFromHand(h, X);
    chooseNone(h);
    expect(isRest(h, 'p2', OPP.c1)).toBe(false);
  });

  it('opposing Leader and my own Characters are not offered', () => {
    const g = pos({ hand: [X], characters: [OPP.c1] }, { characters: [OPP.c2] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c2]);
    chooseNone(g);
    expect(g.card(g.leader('p2')).rested).toBe(false);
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

  it('with no eligible Character the Main effect does nothing', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c5] });
    playFromHand(g, X);
    if (kind(g) === 'choose') chooseNone(g);
    expect(isRest(g, 'p2', OPP.c5)).toBe(false);
  });

  it('[Trigger]: rests 1 opposing Character with cost 5 or less (the Main limit of 2 does not apply)', () => {
    const g = pos({ life: [X, OPP.c1, OPP.c1] }, { characters: [OPP.c5, OPP.c4, OPP.c7] }, 'p2');
    p2Swing(g, OPP.c5);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(offeredCards(g)).toEqual([OPP.c4, OPP.c5].sort()); // the cost-5 attacker qualifies; cost 7 does not
    choose(g, [at(g, 'p2', 'characters', OPP.c4)]);
    expect(isRest(g, 'p2', OPP.c4)).toBe(true);
    expect(kind(g)).not.toBe('choose');
  });

  it('[Trigger]: "up to 1": two eligible Characters, only one rested', () => {
    const g = pos({ life: [X, OPP.c1, OPP.c1] }, { characters: [OPP.c2, OPP.c3, OPP.c6] }, 'p2');
    p2Swing(g, OPP.c6);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p2', 'characters', OPP.c2)]);
    expect(isRest(g, 'p2', OPP.c3)).toBe(false);
  });
});
