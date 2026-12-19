/**
 * OP02-079 Douglas Bullet (Purple Character, cost 5, 6000, Counter +1000, types FILM / The Pirates Fest).
 *
 * Card text: "[On Play] DON!! −1 (You may return the specified number of DON!! cards from your field to
 * your DON!! deck.): Rest up to 1 of your opponent's Characters with a cost of 4 or less."
 *
 * Rules: DON!! −1 is an optional cost. "Up to 1" lets the player choose none (CR 8-4-4-1). The cost
 * limit "or less" includes the boundary. Resting does not K.O. and does not change anything else.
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
  mine,
  OP,
  payDon,
  sorted,
} from './helpers-op02-ind-g4.ts';

const ME = OP.bullet;

function start(p2 = {}) {
  const g = mine({ hand: [ME] }, { characters: [C.c3, C.c4, C.c5], ...p2 });
  play(g, g.find('p1', 'hand', ME));
  return g;
}

function pay(g: ReturnType<typeof start>) {
  accept(g);
  payDon(g, 1);
}

describe('OP02-079 Douglas Bullet: [On Play] DON!! −1: rest up to 1 Character, cost 4 or less', () => {
  it('rests the chosen cost-4 Character (the boundary); it stays on the field', () => {
    const g = start();
    pay(g);
    const target = g.find('p2', 'characters', C.c4);
    choose(g, [target]);
    expect(g.card(target).rested).toBe(true);
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c3, C.c4, C.c5].sort());
  });

  it('offers cost 3 and cost 4 Characters, not the cost 5 one', () => {
    const g = start();
    pay(g);
    expect(choiceCards(g)).toEqual([C.c3, C.c4].sort());
  });

  it('"up to 1": only the one chosen Character is rested', () => {
    const g = start();
    pay(g);
    choose(g, [g.find('p2', 'characters', C.c3)]);
    expect(g.card(g.find('p2', 'characters', C.c4)).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', C.c5)).rested).toBe(false);
  });

  it('"up to 1": the player may rest nothing', () => {
    const g = start();
    pay(g);
    chooseNone(g);
    for (const c of g.zone('p2', 'characters')) expect(c.rested).toBe(false);
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('declining the cost: no DON!! returned, nothing rested, no target question', () => {
    const g = start();
    decline(g);
    expect(decisionKind(g)).toBe('main');
    expect(donOf(g, 'p1').deck).toBe(0);
    for (const c of g.zone('p2', 'characters')) expect(c.rested).toBe(false);
  });

  it('returns exactly 1 DON!! to the DON!! deck (5 rested for the cost, 1 returned)', () => {
    const g = start();
    pay(g);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 1, active: 4, rested: 5 });
  });

  it('an already rested Character is not rested again by this effect, and the others are offered', () => {
    const g = start({ characters: [{ card: C.c3, rested: true }, C.c4] });
    pay(g);
    const offered = choiceCards(g);
    expect(offered).toContain(C.c4);
    choose(g, [g.find('p2', 'characters', C.c4)]);
    expect(g.card(g.find('p2', 'characters', C.c4)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', C.c3)).rested).toBe(true);
  });

  it('only opposing Characters are offered, not your own cost-3 Character or the Leader', () => {
    const g = mine({ hand: [ME], characters: [C.c3] }, { characters: [C.c4] });
    play(g, g.find('p1', 'hand', ME));
    pay(g);
    expect(choiceCards(g)).toEqual([C.c4]);
  });

  it('a Character rested by the effect is not K.O.’d and the opponent keeps all Characters', () => {
    const g = start({ characters: [C.c1] });
    pay(g);
    choose(g, [g.find('p2', 'characters', C.c1)]);
    expect(sorted(g, 'p2', 'trash')).toEqual([]);
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c1]);
  });
});
