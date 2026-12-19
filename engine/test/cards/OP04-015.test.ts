/** OP04-015 Roronoa Zoro. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP04-015';
const start = () => {
  const g = mk({ hand: [ID], characters: [V.c3] }, { characters: [V.c4, V.c1] });
  play(g, ID);
  return g;
};

describe('OP04-015 Roronoa Zoro', () => {
  it("[On Play]: gives up to 1 of your opponent's Characters -2000 power during this turn", () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(3000);
  });

  it('only opponent Characters can be chosen', () => {
    const g = start();
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });

  it('the -2000 lasts only this turn', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });
});
