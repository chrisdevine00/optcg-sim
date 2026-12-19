/**
 * OP02-040 Brook (Green Character, cost 4, 5000, Counter +1000, {FILM}/{Straw Hat Crew}).
 * "[On Play] Play up to 1 [FILM] or [Straw Hat Crew] type Character card with a cost of 3 or less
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

const B = 'OP02-040';
const brook = (hand: string[], extra: object = {}) => {
  const g = pos({ hand: [B, ...hand], ...extra }, {});
  playFromHand(g, B);
  return g;
};

describe('OP02-040 Brook', () => {
  it('plays a cost-3 {FILM} Character from hand for free; only the Brook cost of 4 is spent', () => {
    const g = brook([GR.usopp3]);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', GR.usopp3)]);
    expect(inZone(g, 'p1', 'characters', GR.usopp3)).toBe(true);
    expect(don(g, 'p1')).toEqual({ active: 6, rested: 4 });
  });

  it('the played Character arrives active', () => {
    const g = brook([GR.usopp3]);
    choose(g, [at(g, 'p1', 'hand', GR.usopp3)]);
    expect(isRested(g, at(g, 'p1', 'characters', GR.usopp3))).toBe(false);
  });

  it('"cost of 3 or less": 1, 2 and 3 are offered; 4 is not', () => {
    const g = brook([WB2.sunny1, GR.jinbe2, GR.usopp3, GR.zoro4]);
    expect(offeredIds(g)).toEqual([WB2.sunny1, GR.jinbe2, GR.usopp3].sort());
  });

  it('"[FILM] or [Straw Hat Crew]": a {Straw Hat Crew}-only and a {FILM}-only Character are both offered', () => {
    const g = brook([GR.shcOnly1, GR.filmOnly2]);
    expect(offeredIds(g)).toEqual([GR.shcOnly1, GR.filmOnly2].sort());
  });

  it('a Character with neither type is not offered', () => {
    const g = brook([N.c3, MK.pekoms3, GR.usopp3]);
    expect(offeredIds(g)).toEqual([GR.usopp3]);
  });

  it('only Character cards: a {FILM} Event is not offered', () => {
    const g = brook([GR.filmEvent, GR.usopp3]);
    expect(offeredIds(g)).toEqual([GR.usopp3]);
  });

  it('"up to 1": may play nothing', () => {
    const g = brook([GR.usopp3]);
    chooseNone(g);
    expect(inZone(g, 'p1', 'characters', GR.usopp3)).toBe(false);
  });

  it('"up to 1": plays only one of two eligible Characters', () => {
    const g = brook([GR.usopp3, GR.jinbe2]);
    choose(g, [at(g, 'p1', 'hand', GR.usopp3)]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([GR.jinbe2]);
  });

  it('a played Character with its own [On Play] resolves it: Robin (cost 3) then plays a cost-2 {FILM} Character', () => {
    const g = brook(['OP02-037', GR.jinbe2]);
    choose(g, [at(g, 'p1', 'hand', 'OP02-037')]);
    expect(kind(g)).toBe('choose');
    expect(offeredIds(g)).toEqual([GR.jinbe2]);
    choose(g, [at(g, 'p1', 'hand', GR.jinbe2)]);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([B, 'OP02-037', GR.jinbe2].sort());
  });

  it('with nothing eligible in hand (cost 4 and 5 only) nothing can be played', () => {
    const g = brook([GR.zoro4, GR.franky5]);
    if (kind(g) === 'choose') {
      expect(offeredIds(g)).toEqual([]);
      chooseNone(g);
    }
    expect(kind(g)).toBe('main');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([B]);
  });
});
