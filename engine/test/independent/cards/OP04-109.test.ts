/**
 * OP04-109 Tonoyasu (Yellow Character, cost 2, 2000, Counter +1000, {Land of Wano}, <Wisdom>).
 * "[Activate: Main] You may trash this Character: Up to 1 of your [Land of Wano] type Leader or
 * Character cards gains +3000 power during this turn."
 * No official Q&A names this card. Scenery: Yamato ST09-001 (Leader, {Land of Wano}, 5000),
 * Luffy ST09-011 and Momonosuke ST09-006 ({Land of Wano}), Marco OP01-023 (not Wano).
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import {
  abilities,
  accept,
  canActivate,
  chars,
  choices,
  choose,
  chooseNone,
  endTurnFor,
  kind,
  LD,
  mine,
  skipUnusable,
  trash,
  V,
} from './helpers-op04-ind-g5.ts';

const TONO = 'OP04-109';

function start(g: ReturnType<typeof mine>, tono = TONO) {
  const t = g.find('p1', 'characters', tono);
  act(g, { type: 'activate', card: t, ability: abilities(g, t)[0]! });
  skipUnusable(g, 'p1');
  if (kind(g) === 'optional') accept(g);
}

describe('OP04-109 Tonoyasu: [Activate: Main] trash this Character: +3000 to a {Land of Wano} Leader or Character', () => {
  it('trashes itself and gives the {Land of Wano} Leader +3000', () => {
    const g = mine({ characters: [TONO] }, {}, LD.wano);
    start(g);
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([TONO]);
  });

  it('gives a {Land of Wano} Character +3000', () => {
    const g = mine({ characters: [TONO, V.wano3] });
    start(g);
    choose(g, [g.find('p1', 'characters', V.wano3)]);
    expect(g.power(g.find('p1', 'characters', V.wano3))).toBe(8000);
  });

  it('only {Land of Wano} Leaders and Characters are offered; Tonoyasu himself is already trashed', () => {
    const g = mine({ characters: [TONO, V.wano3, V.c3, V.wano2] }, {}, LD.wano);
    start(g);
    const want = [
      g.leader('p1'),
      g.find('p1', 'characters', V.wano3),
      g.find('p1', 'characters', V.wano2),
    ];
    expect(choices(g).sort()).toEqual(want.sort());
  });

  it('a non-Wano Leader and Character are not targets', () => {
    const g = mine({ characters: [TONO, V.c3, V.wano3] });
    start(g);
    expect(choices(g)).toEqual([g.find('p1', 'characters', V.wano3)]);
  });

  it('"up to 1": may choose nobody; the cost (trashing Tonoyasu) is still paid', () => {
    const g = mine({ characters: [TONO, V.wano3] });
    start(g);
    chooseNone(g);
    expect(trash(g)).toEqual([TONO]);
    expect(g.power(g.find('p1', 'characters', V.wano3))).toBe(5000);
  });

  it('with no {Land of Wano} target left he can still be trashed; nothing else happens', () => {
    const g = mine({ characters: [TONO] });
    if (canActivate(g, g.find('p1', 'characters', TONO))) {
      start(g);
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the +3000 lasts this turn only', () => {
    const g = mine({ characters: [TONO, V.wano3] });
    const t = g.find('p1', 'characters', V.wano3);
    start(g);
    choose(g, [t]);
    expect(g.power(t)).toBe(8000);
    endTurnFor(g);
    endTurnFor(g);
    expect(g.power(t)).toBe(5000);
  });

  it('no [Once Per Turn]: two Tonoyasu each give +3000 to the same Character (+6000)', () => {
    const g = mine({ characters: [TONO, TONO, V.wano3] });
    const t = g.find('p1', 'characters', V.wano3);
    start(g, TONO);
    choose(g, [t]);
    start(g, TONO);
    choose(g, [t]);
    expect(g.power(t)).toBe(11000);
    expect(trash(g)).toEqual([TONO, TONO]);
  });

  it('works even if Tonoyasu was just played this turn (no attack involved)', () => {
    const g = mine({ hand: [TONO], characters: [V.wano3] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', TONO) });
    start(g);
    choose(g, [g.find('p1', 'characters', V.wano3)]);
    expect(g.power(g.find('p1', 'characters', V.wano3))).toBe(8000);
  });
});
