/**
 * OP08-102 Charlotte Opera (Yellow Character, cost 6, 6000, Counter +1000, {Big Mom Pirates}).
 * "[On Play] You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a
 *  cost equal to or less than your number of Life cards."
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  chars,
  drive,
  fill,
  hand,
  kind,
  mine,
  offeredCards,
  sorted,
  trash,
  V,
} from './helpers-op08-ind-g4.ts';

const OPERA = 'OP08-102';

function game(life: number, p2chars: string[], handExtra: string[] = [V.sunny]) {
  const g = mine(
    { hand: [OPERA, ...handExtra], life: fill(V.gordon, life) },
    { characters: p2chars },
  );
  play(g, g.find('p1', 'hand', OPERA));
  return g;
}

/** Accept the "you may", pay with the (only) hand card, and stop at the target choice. */
function toTarget(g: ReturnType<typeof game>) {
  act(g, { type: 'optional', accept: true });
  drive(g, 'p1', { want: [g.find('p1', 'hand', V.sunny)], stopAtTarget: true });
}

describe('OP08-102 Charlotte Opera: [On Play] trash 1 from hand: K.O. a Character with cost ≤ your Life count', () => {
  it('3 Life: offers cost 3 or less only (the cost 4 Character is not offered)', () => {
    const g = game(3, [V.c1, V.c3, V.c4]);
    toTarget(g);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual(sorted([V.c1, V.c3]));
  });

  it('4 Life: the cost 4 Character becomes a legal target, cost 5 is not', () => {
    const g = game(4, [V.c4, V.c5]);
    toTarget(g);
    expect(offeredCards(g)).toEqual([V.c4]);
  });

  it('K.O.s the chosen Character and trashes the hand card paid', () => {
    const g = game(3, [V.c3]);
    toTarget(g);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c3)] });
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([V.c3]);
    expect(trash(g)).toEqual([V.sunny]);
    expect(hand(g)).toEqual([]);
  });

  it('0 Life: only a cost 0 Character could be K.O.’d, so a cost 1 Character is out of reach', () => {
    const g = game(0, [V.c1]);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });

  it('1 Life: a cost 1 Character is a legal target, cost 2 is not', () => {
    const g = game(1, [V.c1, V.c2]);
    toTarget(g);
    expect(offeredCards(g)).toEqual([V.c1]);
  });

  it('declining the "you may": the hand card is kept and nothing is K.O.’d', () => {
    const g = game(4, [V.c1]);
    act(g, { type: 'optional', accept: false });
    expect(hand(g)).toEqual([V.sunny]);
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });

  it('no cards in hand: the cost cannot be paid and nothing is K.O.’d', () => {
    const g = game(4, [V.c1], []);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });

  it('"up to 1": may choose no target after paying (the hand card is still trashed)', () => {
    const g = game(4, [V.c1]);
    toTarget(g);
    drive(g, 'p1', { want: [] });
    expect(chars(g, 'p2')).toEqual([V.c1]);
    expect(trash(g)).toEqual([V.sunny]);
  });
});
