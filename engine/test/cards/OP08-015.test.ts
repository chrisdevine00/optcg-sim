/** OP08-015 Dr.Kureha. */
import { describe, expect, it } from 'vitest';
import { BLUE, hand, none, play, V } from './helpers.ts';
import { candidates, choose, finishOrder, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP08-015';
const CHOPPER = 'ST01-006'; // [Tony Tony.Chopper]
const DK = 'OP08-009'; // {Drum Kingdom}
const board = (deck: string[]) => mk(RED, { hand: [ID], deck });

describe('OP08-015 Dr.Kureha', () => {
  it('[On Play]: looks at 4, takes a [Tony Tony.Chopper] or {Drum Kingdom} card other than [Dr.Kureha], the rest go to the bottom', () => {
    const g = board([BLUE, CHOPPER, DK, ID, V.c1, V.c2]);
    play(g, ID);
    expect(candidates(g).sort()).toEqual(
      [g.find('p1', 'deck', CHOPPER), g.find('p1', 'deck', DK)].sort(),
    ); // the other [Dr.Kureha] and the vanillas are not offered
    choose(g, g.find('p1', 'deck', DK));
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([DK]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c1); // the 5th card was not looked at
    expect(
      g
        .zone('p1', 'deck')
        .slice(-3)
        .map((c) => c.card)
        .sort(),
    ).toEqual([BLUE, CHOPPER, ID].sort());
  });

  it('a [Tony Tony.Chopper] card can be taken', () => {
    const g = board([CHOPPER, BLUE, BLUE, BLUE]);
    play(g, ID);
    choose(g, g.find('p1', 'deck', CHOPPER));
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([CHOPPER]);
  });

  it('only the top 4 are looked at', () => {
    const g = board([BLUE, BLUE, BLUE, BLUE, CHOPPER]);
    play(g, ID);
    expect(candidates(g)).toEqual([]);
  });

  it('"up to 1": may add nothing', () => {
    const g = board([CHOPPER, DK, BLUE, BLUE]);
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
