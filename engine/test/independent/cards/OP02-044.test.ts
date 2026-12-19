/**
 * OP02-044 Wanda (Green Character, cost 2, 3000, Counter +1000, {Minks}).
 * "[On Play] Play up to 1 [Minks] type Character card other than [Wanda] with a cost of 3 or less
 * from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  choose,
  chooseNone,
  don,
  GR,
  inZone,
  isRested,
  kind,
  MK,
  N,
  offeredIds,
  playFromHand,
  pos,
} from './helpers-op02-ind-g2.ts';

const W = 'OP02-044';
const wanda = (hand: string[]) => {
  const g = pos({ hand: [W, ...hand] }, {});
  playFromHand(g, W);
  return g;
};

describe('OP02-044 Wanda', () => {
  it('plays a cost-3 [Minks] Character from hand for free; only the Wanda cost of 2 is spent', () => {
    const g = wanda([MK.pekoms3]);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', MK.pekoms3)]);
    expect(inZone(g, 'p1', 'characters', MK.pekoms3)).toBe(true);
    expect(don(g, 'p1')).toEqual({ active: 8, rested: 2 });
    expect(isRested(g, at(g, 'p1', 'characters', MK.pekoms3))).toBe(false);
  });

  it('"cost of 3 or less": costs 1, 2 and 3 are offered; cost 5 [Minks] is not', () => {
    const g = wanda([MK.tristan1, MK.carrot2, MK.inuarashi3, MK.carrot5]);
    expect(offeredIds(g)).toEqual([MK.tristan1, MK.carrot2, MK.inuarashi3].sort());
  });

  it('"other than [Wanda]": another [Wanda] (same name, different card) is not offered', () => {
    const g = wanda([MK.wandaOther1, W, MK.carrot2]);
    expect(offeredIds(g)).toEqual([MK.carrot2]);
  });

  it('a Character without the [Minks] type is not offered', () => {
    const g = wanda([N.c1, N.c3, GR.usopp3, MK.carrot2]);
    expect(offeredIds(g)).toEqual([MK.carrot2]);
  });

  it('only Character cards, not an Event', () => {
    const g = wanda([GR.filmEvent, MK.carrot2]);
    expect(offeredIds(g)).toEqual([MK.carrot2]);
  });

  it('"up to 1": may play nothing', () => {
    const g = wanda([MK.carrot2]);
    chooseNone(g);
    expect(inZone(g, 'p1', 'characters', MK.carrot2)).toBe(false);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([MK.carrot2]);
  });

  it('"up to 1": only one of two eligible Characters is played', () => {
    const g = wanda([MK.carrot2, MK.pekoms3]);
    choose(g, [at(g, 'p1', 'hand', MK.carrot2)]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([MK.pekoms3]);
  });

  it('only from hand: a [Minks] Character in the deck is not played', () => {
    const g = pos({ hand: [W], deck: [MK.carrot2, N.c1] }, {});
    playFromHand(g, W);
    if (kind(g) === 'choose') {
      expect(offeredIds(g)).toEqual([]);
      chooseNone(g);
    }
    expect(inZone(g, 'p1', 'characters', MK.carrot2)).toBe(false);
  });

  it('a played [Minks] Character with an [On Play] resolves it: Shishilian offers its optional (2) cost', () => {
    const g = wanda([MK.shishilian2]);
    choose(g, [at(g, 'p1', 'hand', MK.shishilian2)]);
    expect(kind(g)).toBe('optional');
  });
});
