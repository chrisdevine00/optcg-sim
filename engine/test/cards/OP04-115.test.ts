/** OP04-115 Gun Modoki. */
import { describe, expect, it } from 'vitest';
import { accept, decline, hand, none, option, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';
import { trigGame } from './helpers-a10g4.ts';

const ID = 'OP04-115';
const WANO = 'OP01-036';
const start = () => {
  const g = mk({ hand: [ID], life: [V.c2, V.c1], characters: [WANO, V.c1] });
  play(g, ID);
  return g;
};
const dbl = (g: ReturnType<typeof start>, c: string) =>
  g.card(g.find('p1', 'characters', c)).keywords.includes('Double Attack');

describe('OP04-115 Gun Modoki', () => {
  it('[Main]: adds 1 Life card to your hand: a {Land of Wano} Character gains [Double Attack] this turn', () => {
    const g = start();
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(g.life('p1')).toBe(1);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'characters', WANO)]);
    expect(dbl(g, WANO)).toBe(true);
    expect(dbl(g, V.c1)).toBe(false);
    g.act({ type: 'endTurn' });
    expect(dbl(g, WANO)).toBe(false);
  });

  it('"you may": declining the cost gives nothing and keeps the Life', () => {
    const g = start();
    decline(g);
    expect(g.life('p1')).toBe(2);
    expect(dbl(g, WANO)).toBe(false);
  });

  it('"up to 1": the cost is paid even if no Character is chosen', () => {
    const g = start();
    accept(g);
    option(g, 'bottom');
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(dbl(g, WANO)).toBe(false);
  });

  it('[Trigger]: up to 1 of your Leader or Character cards gains +1000 power', () => {
    const g = trigGame(ID, {}, []);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });
});
