/**
 * OP02-037 Nico Robin (Green Character, cost 3, 4000, Counter +1000, {FILM}/{Straw Hat Crew}).
 * "[On Play] Play up to 1 [FILM] or [Straw Hat Crew] type Character card with a cost of 2 or less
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
  WB2,
} from './helpers-op02-ind-g2.ts';

const R = 'OP02-037';
const robin = (hand: string[], extra: object = {}) => {
  const g = pos({ hand: [R, ...hand], ...extra }, {});
  playFromHand(g, R);
  return g;
};

describe('OP02-037 Nico Robin', () => {
  it('plays a {FILM} {Straw Hat Crew} Character with cost 2 from hand for free; the Robin cost of 3 is the only DON!! spent', () => {
    const g = robin([GR.jinbe2]);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', GR.jinbe2)]);
    expect(inZone(g, 'p1', 'characters', GR.jinbe2)).toBe(true);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(don(g, 'p1')).toEqual({ active: 7, rested: 3 });
  });

  it('the played Character arrives active', () => {
    const g = robin([GR.jinbe2]);
    choose(g, [at(g, 'p1', 'hand', GR.jinbe2)]);
    expect(isRested(g, at(g, 'p1', 'characters', GR.jinbe2))).toBe(false);
  });

  it('"[FILM] or [Straw Hat Crew]": a {FILM}-only and a {Straw Hat Crew}-only Character are both offered', () => {
    const g = robin([GR.filmOnly2, GR.shcOnly1]);
    expect(offeredIds(g)).toEqual([GR.filmOnly2, GR.shcOnly1].sort());
  });

  it('"cost of 2 or less": costs 1 and 2 are offered, cost 3 is not', () => {
    const g = robin([WB2.sunny1, GR.jinbe2, GR.usopp3]);
    expect(offeredIds(g)).toEqual([WB2.sunny1, GR.jinbe2].sort());
  });

  it('a Character without {FILM} or {Straw Hat Crew} is not offered, however cheap', () => {
    const g = robin([N.c1, N.c2, MK.carrot2, GR.jinbe2]);
    expect(offeredIds(g)).toEqual([GR.jinbe2]);
  });

  it('only Character cards: a {FILM} Event is not offered', () => {
    const g = robin([GR.filmEvent, GR.jinbe2]);
    expect(offeredIds(g)).toEqual([GR.jinbe2]);
  });

  it('a Character with its own effect is fine (no "no base effect" limit): Trafalgar Law (cost 2) is offered', () => {
    const g = robin([GR.law2]);
    expect(offeredIds(g)).toEqual([GR.law2]);
  });

  it('"up to 1": may play nothing', () => {
    const g = robin([GR.jinbe2]);
    chooseNone(g);
    expect(inZone(g, 'p1', 'characters', GR.jinbe2)).toBe(false);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('"up to 1": only one of two eligible Characters is played', () => {
    const g = robin([GR.jinbe2, WB2.sunny1]);
    choose(g, [at(g, 'p1', 'hand', GR.jinbe2)]);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([GR.jinbe2, R].sort());
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([WB2.sunny1]);
  });

  it('only from hand: a matching Character in the deck is not played, and with none in hand nothing can be played', () => {
    const g = robin([], { deck: [GR.jinbe2, N.c1, N.c2] });
    if (kind(g) === 'choose') {
      expect(offeredIds(g)).toEqual([]);
      chooseNone(g);
    }
    expect(kind(g)).toBe('main');
    expect(inZone(g, 'p1', 'characters', GR.jinbe2)).toBe(false);
  });
});
