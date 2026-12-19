/** OP02-113 Helmeppo. */
import { describe, expect, it } from 'vitest';
import { none } from './helpers.ts';
import { attackLeader, choose, costOf, lower, mk, RED, trigStep, V } from './helpers-op02g5.ts';

const ID = 'OP02-113';
const start = (p1: string[], p2: string[]) => {
  const g = mk(RED, { characters: [ID, ...p1] }, { characters: p2 });
  return g;
};
const go = (g: ReturnType<typeof mk>) => attackLeader(g, g.find('p1', 'characters', ID));
const power = (g: ReturnType<typeof mk>) => g.power(g.find('p1', 'characters', ID));

describe('OP02-113 Helmeppo', () => {
  it('[When Attacking]: -2 cost on an opponent Character; if that makes a cost 0 it gains +2000 power', () => {
    const g = start([], [V.c2]);
    go(g);
    choose(g, g.find('p2', 'characters', V.c2));
    expect(costOf(g, 'p2', V.c2)).toBe(0);
    expect(power(g)).toBe(5000);
  });

  it('Q78: another Character with a cost of 0 counts, not only the one just reduced', () => {
    const g = start([], [V.c1, V.c4]);
    lower(g, 'p2', V.c1, 1);
    go(g);
    choose(g, g.find('p2', 'characters', V.c4));
    expect(costOf(g, 'p2', V.c4)).toBe(2);
    expect(power(g)).toBe(5000);
  });

  it('Q79: two Characters with a cost of 0 give +2000, not +4000', () => {
    const g = start([V.c1], [V.c2]);
    lower(g, 'p1', V.c1, 1);
    go(g);
    choose(g, g.find('p2', 'characters', V.c2));
    expect(power(g)).toBe(5000);
  });

  it('with no Character at cost 0 afterwards there is no bonus', () => {
    const g = start([], [V.c4]);
    go(g);
    choose(g, g.find('p2', 'characters', V.c4));
    expect(power(g)).toBe(3000);
  });

  it('"up to 1" may be none: the +2000 is still checked', () => {
    const g = start([V.c1], [V.c4]);
    lower(g, 'p1', V.c1, 1);
    go(g);
    none(g);
    expect(power(g)).toBe(5000);
  });

  it('[Trigger]: plays this card', () => {
    const g = trigStep(ID, {}, []);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });
});
