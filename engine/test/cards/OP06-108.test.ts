/** OP06-108 Tenguyama Hitetsu. */
import { describe, expect, it } from 'vitest';
import { none, pick, PLAIN_BLUE, V } from './helpers.ts';
import { damageGame } from './helpers-hancock-rosi.ts';
import { canPick, WANO1, WANO_L } from './helpers-op06g4.ts';

const ID = 'OP06-108';
const trig = (p1: Parameters<typeof damageGame>[1], p2: Parameters<typeof damageGame>[2] = {}) => {
  const g = damageGame(ID, p1, p2);
  g.act({ type: 'trigger', activate: true });
  return g;
};

describe('OP06-108 Tenguyama Hitetsu', () => {
  it('[Trigger]: up to 1 of your {Land of Wano} Characters gains +2000 power during this turn', () => {
    const g = trig({ leader: PLAIN_BLUE, characters: [WANO1, V.c1] });
    const c = g.find('p1', 'characters', WANO1);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    const before = g.power(c)!;
    pick(g, [c]);
    expect(g.power(c)).toBe(before + 2000);
  });
  it('a {Land of Wano} Leader may be chosen', () => {
    const g = trig({ leader: WANO_L });
    const before = g.power(g.leader('p1'))!;
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(before + 2000);
  });
  it('a Leader of another type is not a candidate', () => {
    const g = trig({ leader: PLAIN_BLUE, characters: [WANO1] });
    expect(canPick(g, g.leader('p1'))).toBe(false);
  });
  it('"up to 1": may choose none', () => {
    const g = trig({ leader: PLAIN_BLUE, characters: [WANO1] });
    const c = g.find('p1', 'characters', WANO1);
    const before = g.power(c)!;
    none(g);
    expect(g.power(c)).toBe(before);
  });
  it('the opponent {Land of Wano} Characters are not candidates', () => {
    const g = trig({ leader: PLAIN_BLUE, characters: [WANO1] }, { characters: [WANO1] });
    expect(canPick(g, g.find('p2', 'characters', WANO1))).toBe(false);
  });
});
