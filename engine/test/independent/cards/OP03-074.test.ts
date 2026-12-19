/**
 * OP03-074 Top Knot (Purple Event, cost 2, {Galley-La Company}{Water Seven}).
 * "[Main] DON!! −2 (You may return the specified number of DON!! cards from your field to your DON!!
 * deck.): Place up to 1 of your opponent's Characters with a cost of 4 or less at the bottom of the
 * owner's deck."  "[Trigger] Activate this card's [Main] effect."
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  chars,
  deck,
  donOf,
  drive,
  kind,
  mine,
  trash,
  triggerHit,
  V,
  offeredCards,
} from './helpers-op03-ind-g4.ts';

const KNOT = 'OP03-074';

function game(p2chars: string[], p1: object = {}) {
  const g = mine({ hand: [KNOT], ...p1 }, { characters: p2chars });
  play(g, g.find('p1', 'hand', KNOT));
  return g;
}

describe('OP03-074 Top Knot: [Main] DON!! −2: place an opposing Character (cost 4 or less) at the bottom of its deck', () => {
  it('places a cost-4 Character (the boundary) at the bottom of the opponent’s deck', () => {
    const g = game([V.c4, V.c3]);
    const before = deck(g, 'p2').length;
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c4)] });
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(deck(g, 'p2')).toHaveLength(before + 1);
    expect(deck(g, 'p2').at(-1)).toBe(V.c4);
  });

  it('the card goes to the bottom, not the trash and not the top', () => {
    const g = game([V.c2]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(deck(g, 'p2')[0]).not.toBe(V.c2);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('a cost-5 Character is not a legal target: only the cost-4 one is offered', () => {
    const g = game([V.c4, V.c5]);
    drive(g, 'p1', { stopAtTarget: true });
    expect(offeredCards(g)).toEqual([V.c4]);
  });

  it('DON!! −2 is paid: two DON!! go back to the DON!! deck', () => {
    const g = game([V.c4]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c4)] });
    expect(donOf(g, 'p1').deck).toBe(2);
  });

  it('"up to 1": may place nothing', () => {
    const g = game([V.c4, V.c3]);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('only 1 Character is placed even with two legal targets', () => {
    const g = game([V.c4, V.c3]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c4), g.find('p2', 'characters', V.c3)] });
    expect(chars(g, 'p2')).toHaveLength(1);
  });

  it('only the opponent’s Characters are offered (my own cost-2 Character is not a target)', () => {
    const g = game([V.c4], { characters: [V.c2] });
    drive(g, 'p1', { stopAtTarget: true });
    expect(offeredCards(g)).toEqual([V.c4]);
    drive(g, 'p1');
    expect(chars(g, 'p1')).toEqual([V.c2]);
  });

  it('declining the DON!! −2 cost: nothing is placed and no DON!! returns', () => {
    const g = game([V.c4]);
    drive(g, 'p1', { yes: false });
    expect(chars(g, 'p2')).toEqual([V.c4]);
    expect(donOf(g, 'p1').deck).toBe(0);
  });

  it('the Event is played with the DON!! left on the field returned: the two it rested can be the ones returned', () => {
    const g = game([V.c4], { costArea: { active: 2, rested: 0 } });
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c4)] });
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 0, deck: 10 });
    expect(kind(g)).toBe('main');
  });

  it('[Trigger]: activating it from Life runs the [Main] effect', () => {
    const g = triggerHit({ life: [KNOT, V.gordon, V.gordon, V.gordon] }, { characters: [V.c4] });
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c4)] });
    expect(chars(g, 'p2')).toEqual([]);
    expect(deck(g, 'p2').at(-1)).toBe(V.c4);
  });
});
