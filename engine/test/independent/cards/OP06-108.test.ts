/**
 * OP06-108 Tenguyama Hitetsu (Yellow Character, cost 1, 2000, Counter +1000, {Land of Wano}/{Kouzuki Clan}).
 * Text: (no effect) [Trigger] Up to 1 of your [Land of Wano] type Leader or Character cards gains +2000 power during this turn.
 */
import { describe, expect, it } from 'vitest';
import { endTurn } from '../helpers.ts';
import {
  C,
  LD,
  theirs,
  mine,
  zone,
  n,
  offeredIds,
  choose,
  hitAndTrigger,
  kind,
} from './helpers-op06-ind-g4.ts';

const HIT = 'OP06-108';
const LIFE = [HIT, C.c1, C.c2, C.c3];

function trig(
  p1: Parameters<typeof theirs>[0] = {},
  p2: Parameters<typeof theirs>[1] = {},
  l1: string = LD.wano,
) {
  const g = theirs({ life: LIFE, ...p1 }, p2, l1);
  hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
  return g;
}

describe('OP06-108 Tenguyama Hitetsu: [Trigger] a {Land of Wano} Leader or Character gets +2000 this turn', () => {
  it("offers only our {Land of Wano} Leader and Characters (not other types, not the opponent's)", () => {
    const g = trig({ characters: [C.wano3, C.c3] }, { characters: [C.wano5] });
    expect(kind(g)).toBe('choose');
    expect(offeredIds(g)).toEqual(['OP01-031', C.wano3].sort());
  });

  it('a chosen Character gets +2000', () => {
    const g = trig({ characters: [C.wano3] });
    choose(g, [g.find('p1', 'characters', C.wano3)]);
    expect(g.power(g.find('p1', 'characters', C.wano3))).toBe(7000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the Leader can be chosen: +2000', () => {
    const g = trig({ characters: [C.wano3] });
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(g.power(g.find('p1', 'characters', C.wano3))).toBe(5000);
  });

  it('"up to 1": may choose nobody', () => {
    const g = trig({ characters: [C.wano3] });
    choose(g, []);
    expect(g.power(g.find('p1', 'characters', C.wano3))).toBe(5000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with a non-Wano Leader and no Wano Character there is nothing to choose', () => {
    const g = trig({ characters: [C.c3] }, {}, LD.neutral);
    expect(kind(g)).not.toBe('choose');
    expect(g.power(g.find('p1', 'characters', C.c3))).toBe(5000);
  });

  it('"during this turn": the bonus is gone on our next turn', () => {
    const g = trig({ characters: [C.wano3] });
    choose(g, [g.find('p1', 'characters', C.wano3)]);
    endTurn(g);
    endTurn(g);
    expect(g.power(g.find('p1', 'characters', C.wano3))).toBe(5000);
  });

  it('the Trigger card goes to the trash and Hitetsu is not played', () => {
    const g = trig({ characters: [C.wano3] });
    choose(g, []);
    expect(zone(g, 'p1', 'trash')).toEqual([HIT]);
    expect(zone(g, 'p1', 'characters')).toEqual([C.wano3]);
  });

  it('declining the Trigger: Hitetsu goes to the hand and nothing gets +2000', () => {
    const g = theirs({ life: LIFE, characters: [C.wano3] }, {}, LD.wano);
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), false);
    expect(zone(g, 'p1', 'hand')).toEqual([HIT]);
    expect(g.power(g.find('p1', 'characters', C.wano3))).toBe(5000);
  });

  it('it has no field effect: Hitetsu on the field does nothing (vanilla body 2000)', () => {
    const g = mine({ characters: [HIT, C.wano3] }, {}, LD.wano);
    expect(g.power(g.find('p1', 'characters', HIT))).toBe(2000);
    expect(g.power(g.find('p1', 'characters', C.wano3))).toBe(5000);
    expect(n(g, 'p1', 'characters')).toBe(2);
  });
});
