/** OP04-109 Tonoyasu: [Activate: Main] you may trash this Character: +3000 on a {Land of Wano} Leader or Character. */
import { describe, expect, it } from 'vitest';
import { none, pick, V } from './helpers.ts';
import { activate, canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP04-109';
const WANO = 'OP01-036';
const start = () => {
  const g = mk({ characters: [ID, WANO, V.c1] });
  activate(g, g.find('p1', 'characters', ID), 'boost');
  return g;
};

describe('OP04-109 Tonoyasu', () => {
  it('trashes itself: a {Land of Wano} Character gains +3000 power during this turn', () => {
    const g = start();
    const w = g.find('p1', 'characters', WANO);
    pick(g, [w]);
    expect(g.power(w)).toBe(6000);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([WANO, V.c1]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('must not offer a Character that is not {Land of Wano}', () => {
    const g = start();
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', WANO))).toBe(true);
  });

  it('"up to 1": the cost is paid even when nothing is chosen', () => {
    const g = start();
    none(g);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
    expect(g.power(g.find('p1', 'characters', WANO))).toBe(3000);
  });

  it('the boost lasts only this turn', () => {
    const g = start();
    const w = g.find('p1', 'characters', WANO);
    pick(g, [w]);
    g.act({ type: 'endTurn' });
    expect(g.power(w)).toBe(3000);
  });
});
