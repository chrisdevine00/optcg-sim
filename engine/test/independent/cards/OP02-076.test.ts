/**
 * OP02-076 Shiryu (Purple Character, cost 4, 5000, Counter +1000, type Impel Down).
 *
 * Card text: "[On Play] DON!! −1 (You may return the specified number of DON!! cards from your field
 * to your DON!! deck.): K.O. up to 1 of your opponent's Characters with a cost of 1 or less."
 *
 * Rules: "DON!! −1" is an optional cost; if it is not paid nothing else happens. "Up to 1" lets the
 * player choose none (CR 8-4-4-1), and the cost limit "or less" includes the boundary.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  accept,
  C,
  choiceCards,
  choose,
  chooseNone,
  decline,
  decisionKind,
  donOf,
  kind,
  mine,
  OP,
  payDon,
  sorted,
} from './helpers-op02-ind-g4.ts';

const ME = OP.shiryu;

function start(p1 = {}, p2 = {}) {
  const g = mine({ hand: [ME], ...p1 }, { characters: [C.c1, C.c2, C.c3], ...p2 });
  play(g, g.find('p1', 'hand', ME));
  return g;
}

function payAndTarget(g: ReturnType<typeof start>) {
  accept(g);
  payDon(g, 1);
}

describe('OP02-076 Shiryu: [On Play] DON!! −1: K.O. up to 1 Character with cost 1 or less', () => {
  it('K.O.s the chosen cost-1 Character, which goes to its owner’s trash', () => {
    const g = start();
    payAndTarget(g);
    choose(g, [g.find('p2', 'characters', C.c1)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c2, C.c3].sort());
    expect(sorted(g, 'p2', 'trash')).toEqual([C.c1]);
  });

  it('offers only the cost-1 Character (the boundary); cost 2 and 3 are not offered', () => {
    const g = start();
    payAndTarget(g);
    expect(choiceCards(g)).toEqual([C.c1]);
  });

  it('offers nothing to K.O. when the opponent has only Characters with cost 2 or more', () => {
    const g = start({}, { characters: [C.c2, C.c3] });
    payAndTarget(g);
    expect(choiceCards(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c2, C.c3].sort());
  });

  it('"up to 1": at most one cost-1 Character is K.O.’d even if there are two', () => {
    const g = start({}, { characters: [C.c1, C.c1, C.c2] });
    payAndTarget(g);
    choose(g, [g.find('p2', 'characters', C.c1, 0)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c1, C.c2].sort());
  });

  it('"up to 1": the player may K.O. nothing, and the DON!! is already returned', () => {
    const g = start();
    payAndTarget(g);
    chooseNone(g);
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c1, C.c2, C.c3].sort());
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('declining the DON!! −1 cost: no DON!! returned, no K.O., no target question', () => {
    const g = start();
    decline(g);
    expect(decisionKind(g)).toBe('main');
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c1, C.c2, C.c3].sort());
  });

  it('the cost returns exactly 1 DON!! to the DON!! deck', () => {
    const g = start();
    payAndTarget(g);
    // 10 DON!!: 4 rested to play Shiryu, 1 returned.
    expect(donOf(g, 'p1')).toMatchObject({ deck: 1, active: 5, rested: 4 });
  });

  it('the DON!! that paid for Shiryu are still on the field and can be returned (4 DON!! only)', () => {
    const g = start({ costArea: { active: 4, rested: 0 } });
    expect(kind(g)).toBe('optional');
    accept(g);
    payDon(g, 1, 'costRested');
    expect(donOf(g, 'p1')).toMatchObject({ deck: 7, rested: 3, active: 0 });
  });

  it('only the opponent’s Characters are offered, not your own cost-1 Character', () => {
    const g = start({ characters: [C.c1] }, { characters: [C.c1] });
    payAndTarget(g);
    expect(choiceCards(g)).toEqual([C.c1]);
    const mineC1 = g.find('p1', 'characters', C.c1);
    choose(g, [g.find('p2', 'characters', C.c1)]);
    expect(sorted(g, 'p1', 'characters')).toEqual([C.c1, ME].sort());
    expect(g.card(mineC1).zone).toBe('characters');
  });

  it('the opponent’s Leader is not a target', () => {
    const g = start({}, { characters: [] });
    payAndTarget(g);
    expect(choiceCards(g)).toEqual([]);
  });
});
