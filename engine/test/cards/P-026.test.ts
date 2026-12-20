/** P-026 Morgan. */
import { describe, expect, it } from 'vitest';
import { canPick, expectDecision, finishBattle, mk, none, pick, V } from './helpers-st0109g7.ts';

const ID = 'P-026';
const start = () => {
  const g = mk({ characters: [ID, V.c4] }, { characters: [V.c4, V.c2] }); // cost 4, 2
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  return g;
};
const cost = (g: ReturnType<typeof start>, c: string) => g.card(g.find('p2', 'characters', c)).cost;

describe('P-026 Morgan', () => {
  it("[When Attacking]: gives up to 1 of your opponent's Characters -3 cost during this turn", () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(cost(g, V.c4)).toBe(1);
    expect(cost(g, V.c2)).toBe(2);
    expectDecision(g, 'block', 'p2');
  });

  it('the reduction ends with the turn', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', V.c4)]);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(cost(g, V.c4)).toBe(4);
  });

  it("only the opponent's Characters are candidates", () => {
    const g = start();
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(false);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    none(g);
    expect(cost(g, V.c4)).toBe(4);
  });

  it('needs no DON!! given (it is not a [DON!! x1] effect)', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
  });
});
