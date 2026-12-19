/** EB01-006 Tony Tony.Chopper. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, V } from './helpers.ts';
import { attackLeader, finishBattle, mk, offeredPicks, p2Attacks } from './helpers-eb01g1.ts';

const ID = 'EB01-006';

describe('EB01-006 Tony Tony.Chopper', () => {
  const start = (don: number, opp = [V.c5, V.c3]) => {
    const g = mk(
      { characters: [{ card: ID, don }], costArea: { active: 5, rested: 0 } },
      { characters: opp },
    );
    attackLeader(g, g.find('p1', 'characters', ID));
    return g;
  };

  it('[DON!! x2][When Attacking]: up to 1 opponent Character gets -3000 power this turn', () => {
    const g = start(2);
    expect(offeredPicks(g).sort()).toEqual(
      [g.find('p2', 'characters', V.c5), g.find('p2', 'characters', V.c3)].sort(),
    );
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(4000);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('the Leader is not a target (Characters only) and "up to 1" may be left empty', () => {
    const g = start(2);
    expect(offeredPicks(g)).not.toContain(g.leader('p2'));
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
  });

  it('the -3000 lasts the turn, not only the battle', () => {
    const g = start(2);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    finishBattle(g);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(2000);
  });

  it('must not fire with only 1 DON!! given', () => {
    const g = start(1);
    expect(dec(g)?.kind).toBe('block');
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
  });

  it('[Blocker]: can be declared as a blocker against an opponent attack', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] }, V.c5);
    expect(
      g.isLegal({ type: 'block', blocker: g.find('p1', 'characters', ID), player: 'p1' }),
    ).toBe(true);
  });
});
