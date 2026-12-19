/** ST01-005 Jinbe. */
import { describe, expect, it } from 'vitest';
import { dec, game, none, pick, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'ST01-005';
const start = (don: number, extra: string[] = [V.c1]) => {
  const g = game(
    {
      leader: PLAIN_PURPLE,
      characters: [{ card: ID, don }, ...extra],
      costArea: { active: 5, rested: 0 },
    },
    { leader: PLAIN_BLUE },
  );
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  return g;
};

describe('ST01-005 Jinbe', () => {
  it('[DON!! x1] [When Attacking]: +1000 to your Leader or another Character, not himself', () => {
    const g = start(1);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(4000);
  });

  it('can boost the Leader, lasting the turn', () => {
    const g = start(1);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('"up to 1": may boost nothing', () => {
    const g = start(1);
    none(g);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('must not fire with no DON!! given', () => {
    const g = start(0);
    expect(dec(g)?.kind).toBe('block');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Q5: another [Jinbe] is a legal target', () => {
    const g = start(1, [ID]);
    const other = g.find('p1', 'characters', ID, 1);
    expect(canPick(g, other)).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', ID, 0))).toBe(false);
    pick(g, [other]);
    expect(g.power(other)).toBe(6000);
  });
});
