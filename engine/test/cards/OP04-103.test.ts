/** OP04-103 Kouzuki Hiyori. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';
import { cardsOf, trigGame } from './helpers-a10g4.ts';

const ID = 'OP04-103';
const WANO = 'OP01-036';

const start = () => {
  const g = mk({ hand: [ID], characters: [WANO, V.c1] });
  play(g, ID);
  return g;
};

describe('OP04-103 Kouzuki Hiyori', () => {
  it('[On Play]: a {Land of Wano} Character gains +1000 power during this turn', () => {
    const g = start();
    const w = g.find('p1', 'characters', WANO);
    pick(g, [w]);
    expect(g.power(w)).toBe(4000);
    g.act({ type: 'endTurn' });
    expect(g.power(w)).toBe(3000);
  });

  it('may also go to this Character (a {Land of Wano} type itself)', () => {
    const g = start();
    const self = g.find('p1', 'characters', ID);
    pick(g, [self]);
    expect(g.power(self)).toBe(1000);
  });

  it('must not offer a Character that is not {Land of Wano}; "up to 1" may be empty', () => {
    const g = start();
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    none(g);
    expect(g.power(g.find('p1', 'characters', WANO))).toBe(3000);
  });

  it('[Trigger]: play this card', () => {
    const g = trigGame(ID);
    g.act({ type: 'trigger', activate: true });
    expect(cardsOf(g, 'p1', 'characters')).toEqual([ID]);
  });
});
