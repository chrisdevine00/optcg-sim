/** P-017 Trafalgar Law. */
import { describe, expect, it } from 'vitest';
import { canPick, expectDecision, mk, none, pick, play, V } from './helpers-st0109g7.ts';

const ID = 'P-017';
const start = () => {
  const g = mk({ hand: [ID] }, { characters: [V.c3, V.c1] });
  play(g, ID);
  return g;
};

describe('P-017 Trafalgar Law', () => {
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

  it("only the opponent's Characters are candidates (no Leader, none of yours)", () => {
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

  it('a Character lowered by the effect is not K.O.d by the lowering alone', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(1000);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
