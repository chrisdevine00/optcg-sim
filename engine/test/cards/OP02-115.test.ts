/** OP02-115 Monkey.D.Garp. */
import { describe, expect, it } from 'vitest';
import { none } from './helpers.ts';
import { attackLeader, canPick, choose, lower, mk, RED, V } from './helpers-op02g5.ts';

const ID = 'OP02-115';
const start = (don: number) => {
  const g = mk(
    RED,
    { characters: [{ card: ID, don } as never], costArea: { active: 10 - don, rested: 0 } },
    { characters: [V.c1, V.c3] },
  );
  lower(g, 'p2', V.c1, 1);
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP02-115 Monkey.D.Garp', () => {
  it('[DON!! x2] [When Attacking]: K.O.s an opponent Character with a cost of 0', () => {
    const g = start(2);
    choose(g, g.find('p2', 'characters', V.c1));
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
  });

  it('only a cost of exactly 0 can be chosen', () => {
    const g = start(2);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
  });

  it('with only 1 DON!! given nothing happens', () => {
    const g = start(1);
    expect(g.decider).toBe('p2');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1" may be none', () => {
    const g = start(2);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
