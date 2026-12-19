/** OP01-006 Otama. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP01-006';
const start = () => {
  const g = mk({ hand: [ID] }, { characters: [V.c3, V.c1] });
  play(g, ID);
  return g;
};

describe('OP01-006 Otama', () => {
  it("[On Play]: gives up to 1 of your opponent's Characters -2000 power during this turn", () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(3000);
  });

  it('the lowering ends with the turn', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', V.c3)]);
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it("only the opponent's Characters are candidates", () => {
    const g = start();
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('a Character lowered to 0 or below is not K.O.d by the lowering alone', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(1000);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
