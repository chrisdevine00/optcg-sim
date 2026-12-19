/**
 * OP03-026 Kuroobi (Green Character, cost 4, 3000, Counter +1000, {Fish-Man}/{Arlong Pirates}/{East Blue}).
 * "[On Play] If your Leader has the [East Blue] type, rest up to 1 of your opponent's Characters."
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
  isRest,
  kind,
  LD3,
  offeredCards,
  OPP,
  p2Swing,
  passBlock,
  playFromHand,
  pos,
  restedC,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-026';

describe('OP03-026 Kuroobi', () => {
  it('East Blue Leader: rests 1 opposing Character; costs 4', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c3] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c3)]);
    expect(isRest(g, 'p2', OPP.c3)).toBe(true);
    expect(donOf(g, 'p1')).toEqual({ active: 6, rested: 4 });
  });

  it('there is no cost limit: a cost-7 Character can be rested', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c7] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c7]);
    choose(g, [at(g, 'p2', 'characters', OPP.c7)]);
    expect(isRest(g, 'p2', OPP.c7)).toBe(true);
  });

  it('"up to 1": only one of two Characters is rested', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c3, OPP.c5] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c5)]);
    expect(isRest(g, 'p2', OPP.c5)).toBe(true);
    expect(isRest(g, 'p2', OPP.c3)).toBe(false);
  });

  it('"up to 1": none may be chosen', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c3] });
    playFromHand(g, X);
    chooseNone(g);
    expect(isRest(g, 'p2', OPP.c3)).toBe(false);
  });

  it('only Characters: the opposing Leader is not offered and stays active', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c3] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c3]);
    chooseNone(g);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });

  it('a Leader without the East Blue type: nothing is rested', () => {
    const g = pos({ leader: LD3.kid, hand: [X] }, { characters: [OPP.c3] });
    playFromHand(g, X);
    if (kind(g) === 'choose') chooseNone(g);
    expect(isRest(g, 'p2', OPP.c3)).toBe(false);
  });

  it('none of my own Characters are offered', () => {
    const g = pos({ leader: LD3.kuro, hand: [X], characters: [OPP.c1] }, { characters: [OPP.c3] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c3]);
    chooseNone(g);
  });

  it('with no opposing Characters nothing is asked and the turn goes on', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, {});
    playFromHand(g, X);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
  });

  it('[Trigger]: Play this card, and its [On Play] then fires (East Blue Leader)', () => {
    const g = pos(
      { leader: LD3.kuro, life: [X, OPP.c1, OPP.c1] },
      { characters: [OPP.c5, OPP.c3] },
      'p2',
    );
    p2Swing(g, OPP.c5);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(charsOf(g, 'p1')).toEqual([X]);
    choose(g, [at(g, 'p2', 'characters', OPP.c3)]);
    expect(isRest(g, 'p2', OPP.c3)).toBe(true);
  });

  it('[Trigger]: played for free (no DON!! spent)', () => {
    const g = pos(
      { leader: LD3.kid, life: [X, OPP.c1, OPP.c1] },
      { characters: [restedC(OPP.c5), OPP.c3] },
      'p2',
    );
    p2Swing(g, OPP.c3);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(charsOf(g, 'p1')).toEqual([X]);
    expect(donOf(g, 'p1')).toEqual({ active: 10, rested: 0 });
  });
});
