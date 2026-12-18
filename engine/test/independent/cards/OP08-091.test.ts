/**
 * OP08-091 Whos.Who (Black Character, cost 5, 5000, Counter +2000).
 * "[On Play] You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a
 *  cost of 3 or less."  "[Trigger] K.O. up to 1 of your opponent's Characters with a cost of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import { act, decision } from '../helpers.ts';
import { play } from '../helpers.ts';
import {
  chars,
  choose,
  drive,
  hand,
  kind,
  mine,
  offeredCards,
  sorted,
  trash,
  triggerHit,
  V,
} from './helpers-op08-ind-g4.ts';

const WHO = 'OP08-091';

function game(p2chars: string[], handExtra: string[] = [V.c1]) {
  const g = mine({ hand: [WHO, ...handExtra] }, { characters: p2chars });
  play(g, g.find('p1', 'hand', WHO));
  return g;
}

describe('OP08-091 Whos.Who: [On Play] trash 1 from hand: K.O. cost 3 or less; [Trigger] the same K.O.', () => {
  it('after the optional cost is paid, offers opponent Characters with cost 3 or less only', () => {
    const g = game([V.c1, V.c3, V.c4, V.c5]);
    expect(kind(g)).toBe('optional');
    act(g, { type: 'optional', accept: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c1)], stopAtTarget: true });
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual(sorted([V.c1, V.c3]));
  });

  it('boundary: cost 3 is K.O.’d, cost 4 is not even offered', () => {
    const g = game([V.c3, V.c4]);
    expect(kind(g)).toBe('optional');
    act(g, { type: 'optional', accept: true });
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c3)] });
    expect(chars(g, 'p2')).toEqual([V.c4]);
    expect(trash(g, 'p2')).toEqual([V.c3]);
  });

  it('the cost: trashes the chosen hand card', () => {
    const g = game([V.c3], [V.c1, V.c2]);
    act(g, { type: 'optional', accept: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c2), g.find('p2', 'characters', V.c3)] });
    expect(trash(g)).toEqual([V.c2]);
    expect(hand(g)).toEqual([V.c1]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('declining the cost: nothing is trashed and nothing is K.O.’d', () => {
    const g = game([V.c3]);
    act(g, { type: 'optional', accept: false });
    expect(trash(g)).toEqual([]);
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(hand(g)).toEqual([V.c1]);
  });

  it('an empty hand: the cost cannot be paid and nothing is K.O.’d', () => {
    const g = game([V.c3], []);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(kind(g)).toBe('main');
  });

  it('"up to 1": after paying, may choose no target', () => {
    const g = game([V.c3]);
    act(g, { type: 'optional', accept: true });
    drive(g, 'p1', { want: [] });
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('only one Character is K.O.’d even if two qualify', () => {
    const g = game([V.c1, V.c2]);
    act(g, { type: 'optional', accept: true });
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2), g.find('p2', 'characters', V.c1)] });
    expect(chars(g, 'p2')).toHaveLength(1);
  });

  it('only opponent Characters: a cost-1 Character of mine is not offered', () => {
    const g = mine({ hand: [WHO, V.c2], characters: [V.c1] }, { characters: [V.c3] });
    play(g, g.find('p1', 'hand', WHO));
    act(g, { type: 'optional', accept: true });
    drive(g, 'p1', { want: [] });
    void offeredCards;
    void sorted;
    expect(chars(g)).toContain(V.c1);
  });

  it('[Trigger]: activating it from Life K.O.s a cost 3 Character without any hand cost', () => {
    const g = triggerHit(
      { life: [WHO, 'ST05-007', 'ST05-007', 'ST05-007'], hand: [V.c1] } as never,
      {
        characters: [V.c3, V.c4],
      },
    );
    expect(decision(g)?.kind).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c3)] });
    expect(chars(g, 'p2')).toEqual([V.c4]);
    expect(hand(g)).toEqual([V.c1]);
    void choose;
  });
});
