/** P-037 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { finishBattle, mk, rested, V } from './helpers-st0109g7.ts';

const ID = 'P-037';
const attack = (others: Array<string | { card: string; rested: boolean }>) => {
  const g = mk({ characters: [ID, ...others] });
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  return g;
};
const me = (g: ReturnType<typeof attack>) => g.find('p1', 'characters', ID);

describe('P-037 Monkey.D.Luffy', () => {
  it('[When Attacking]: with 2 or more rested Characters (the attacker counts) this Character gains +1000 power', () => {
    const g = attack([rested(V.c1)]);
    expect(g.power(me(g))).toBe(5000);
  });

  it('with only the attacker rested there is no bonus', () => {
    const g = attack([V.c1]);
    expect(g.power(me(g))).toBe(4000);
  });

  it('with 3 rested Characters the bonus is still +1000', () => {
    const g = attack([rested(V.c1), rested(V.c2)]);
    expect(g.power(me(g))).toBe(5000);
  });

  it("the opponent's rested Characters are not counted", () => {
    const g = mk({ characters: [ID] }, { characters: [rested(V.c1), rested(V.c2)] });
    g.act({ type: 'attack', attacker: me(g), target: g.leader('p2') });
    expect(g.power(me(g))).toBe(4000);
  });

  it('the bonus ends with the turn', () => {
    const g = attack([rested(V.c1)]);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.power(me(g))).toBe(4000);
  });
});
