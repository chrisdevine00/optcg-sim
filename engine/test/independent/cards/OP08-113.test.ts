/**
 * OP08-113 S-Bear (Yellow Character, cost 3, 4000, Counter +1000, {Egghead}/{Seraphim}).
 * No effect text. "[Trigger] You may trash 1 card from your hand: If you have 2 or less Life cards,
 *  play this card and K.O. up to 1 of your opponent's Characters with a cost of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  chars,
  choices,
  deck,
  drive,
  hand,
  kind,
  mine,
  trash,
  triggerHit,
  V,
} from './helpers-op08-ind-g4.ts';

const BEAR = 'OP08-113';

function trig(lifeCards: number, p2chars: string[] = [V.c3], handCards: string[] = [V.c7]) {
  const g = triggerHit(
    { life: [BEAR, ...Array(lifeCards).fill(V.gordon)], hand: handCards },
    { characters: p2chars },
  );
  act(g, { type: 'trigger', activate: true });
  return g;
}

describe('OP08-113 S-Bear: [Trigger] trash 1: if 2 or less Life, play this card and K.O. a cost 3 or less Character', () => {
  it('2 Life left after the hit: plays S-Bear and K.O.s a cost 3 Character', () => {
    const g = trig(2);
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c7), g.find('p2', 'characters', V.c3)] });
    expect(chars(g)).toEqual([BEAR]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g)).toEqual([V.c7]);
  });

  it('3 Life left after the hit: neither played nor K.O.’d (the hand card was still paid)', () => {
    const g = trig(3);
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c7), g.find('p2', 'characters', V.c3)] });
    expect(chars(g)).toEqual([]);
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('0 Life left after the hit: still plays (0 is 2 or less)', () => {
    const g = trig(0);
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c7), g.find('p2', 'characters', V.c3)] });
    expect(chars(g)).toEqual([BEAR]);
  });

  it('the K.O. offers cost 3 or less only: cost 4 is not offered', () => {
    const g = trig(2, [V.c3, V.c4]);
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c7)], stopAtTarget: true });
    expect(kind(g)).toBe('choose');
    expect(choices(g)).toEqual([g.find('p2', 'characters', V.c3)]);
  });

  it('"up to 1": S-Bear is still played when no K.O. target is chosen', () => {
    const g = trig(2);
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c7)] });
    expect(chars(g)).toEqual([BEAR]);
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('no K.O. target at all (only a cost 4 Character): S-Bear is still played', () => {
    const g = trig(2, [V.c4]);
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c7)] });
    expect(chars(g)).toEqual([BEAR]);
    expect(chars(g, 'p2')).toEqual([V.c4]);
  });

  it('declining the [Trigger]: S-Bear goes to the hand', () => {
    const g = triggerHit(
      { life: [BEAR, V.gordon, V.gordon], hand: [V.c7] },
      { characters: [V.c3] },
    );
    act(g, { type: 'trigger', activate: false });
    expect(hand(g).sort()).toEqual([BEAR, V.c7].sort());
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('empty hand: the cost cannot be paid, so the [Trigger] cannot be activated', () => {
    const g = triggerHit({ life: [BEAR, V.gordon, V.gordon], hand: [] }, { characters: [V.c3] });
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
  });

  it('played from hand it has no effect', () => {
    const g = mine({ hand: [BEAR] }, { characters: [V.c3] });
    play(g, g.find('p1', 'hand', BEAR));
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(deck(g)).toHaveLength(15);
  });
});
