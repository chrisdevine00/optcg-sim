/**
 * OP03-028 Jango (Green Character, cost 5, 6000, {East Blue}/{Black Cat Pirates}).
 * "[On Play] Choose one:
 *  - Set up to 1 of your [East Blue] type Leader or Character cards with a cost of 6 or less as active.
 *  - Rest this Character and up to 1 of your opponent's Characters."
 * Q&A: a Character without {East Blue} cannot be set active by the first mode; in the second mode I
 * cannot decide not to rest this Character.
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
  offeredCards,
  OPP,
  optionLabels,
  pickOptionLabel,
  playFromHand,
  pos,
  restedC,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-028';
const SET = 'set up to 1';
const REST = 'rest this';

describe('OP03-028 Jango', () => {
  it('offers the two modes', () => {
    const g = pos({ hand: [X] }, {});
    playFromHand(g, X);
    expect(kind(g)).toBe('choose');
    expect(optionLabels(g)).toHaveLength(2);
  });

  it('mode 1: sets a rested {East Blue} Character with cost 6 or less as active; costs 5', () => {
    const g = pos({ hand: [X], characters: [restedC(EB.c3)] }, {});
    playFromHand(g, X);
    pickOptionLabel(g, SET);
    choose(g, [at(g, 'p1', 'characters', EB.c3)]);
    expect(isRest(g, 'p1', EB.c3)).toBe(false);
    expect(donOf(g, 'p1')).toEqual({ active: 5, rested: 5 });
    expect(isRest(g, 'p1', X)).toBe(false); // mode 1 does not rest Jango
  });

  it('mode 1: "cost of 6 or less" is inclusive (Kuro, cost 6) and a cost-7 {East Blue} is not offered', () => {
    const g = pos({ hand: [X], characters: [restedC(EB.kuro6), restedC(EB.c7)] }, {});
    playFromHand(g, X);
    pickOptionLabel(g, SET);
    expect(offeredCards(g)).not.toContain(EB.c7);
    expect(offeredCards(g)).toContain(EB.kuro6);
    chooseNone(g);
  });

  it('Q&A: mode 1 cannot set active a Character that lacks the {East Blue} type', () => {
    const g = pos({ hand: [X], characters: [restedC(OPP.c3), restedC(EB.c2)] }, {});
    playFromHand(g, X);
    pickOptionLabel(g, SET);
    expect(offeredCards(g)).not.toContain(OPP.c3);
    expect(offeredCards(g)).toContain(EB.c2);
    chooseNone(g);
  });

  it('mode 1: opposing Characters are never offered', () => {
    const g = pos({ hand: [X], characters: [restedC(EB.c2)] }, { characters: [restedC(EB.c1)] });
    playFromHand(g, X);
    pickOptionLabel(g, SET);
    expect(offeredCards(g)).not.toContain(EB.c1);
    chooseNone(g);
    expect(isRest(g, 'p2', EB.c1)).toBe(true);
  });

  it('mode 1: "up to 1": setting nothing active is allowed; only one of two is set', () => {
    const g = pos({ hand: [X], characters: [restedC(EB.c1), restedC(EB.c2)] }, {});
    playFromHand(g, X);
    pickOptionLabel(g, SET);
    choose(g, [at(g, 'p1', 'characters', EB.c1)]);
    expect(isRest(g, 'p1', EB.c1)).toBe(false);
    expect(isRest(g, 'p1', EB.c2)).toBe(true);
  });

  it('mode 2: rests Jango and up to 1 opposing Character of any cost', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c7] });
    playFromHand(g, X);
    pickOptionLabel(g, REST);
    choose(g, [at(g, 'p2', 'characters', OPP.c7)]);
    expect(isRest(g, 'p2', OPP.c7)).toBe(true);
    expect(isRest(g, 'p1', X)).toBe(true);
  });

  it('Q&A mode 2: Jango is rested even if I pick no opposing Character', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c3] });
    playFromHand(g, X);
    pickOptionLabel(g, REST);
    chooseNone(g);
    expect(isRest(g, 'p1', X)).toBe(true);
    expect(isRest(g, 'p2', OPP.c3)).toBe(false);
  });

  it('mode 2 with no opposing Character: Jango still rests', () => {
    const g = pos({ hand: [X] }, {});
    playFromHand(g, X);
    pickOptionLabel(g, REST);
    if (kind(g) === 'choose') chooseNone(g);
    expect(isRest(g, 'p1', X)).toBe(true);
  });

  it('mode 2: only one of two opposing Characters is rested, and my own Characters are not offered', () => {
    const g = pos({ hand: [X], characters: [OPP.c1] }, { characters: [OPP.c3, OPP.c4] });
    playFromHand(g, X);
    pickOptionLabel(g, REST);
    expect(offeredCards(g)).toEqual([OPP.c3, OPP.c4].sort());
    choose(g, [at(g, 'p2', 'characters', OPP.c3)]);
    expect(isRest(g, 'p2', OPP.c4)).toBe(false);
    expect(isRest(g, 'p1', OPP.c1)).toBe(false);
  });
});
