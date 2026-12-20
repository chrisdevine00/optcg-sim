/**
 * ST01-012 Monkey.D.Luffy (Red Character, cost 5, 6000, no Counter, [Rush], {Straw Hat Crew}/{Supernovas}).
 * "[Rush] [DON!! x2] [When Attacking] Your opponent cannot activate [Blocker] during this battle."
 * Official Q&A: the opponent can activate [Blocker] when another Character attacks later.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  blockers,
  BL,
  canBlockWith,
  endBattle,
  hitLeader,
  kind,
  passBlock,
  pos,
  VN,
} from './helpers-st0109-ind-g1.ts';
import { attackers } from './kit.ts';

const L = 'ST01-012';

const luffy = (
  don: number,
  opp: string[],
  opts: { rested?: boolean; played?: boolean } = {},
  mine: string[] = [],
) =>
  pos(
    {
      characters: [
        { card: L, don, rested: opts.rested ?? false, playedThisTurn: opts.played ?? false },
        ...mine,
      ],
      costArea: { active: 10 - don, rested: 0 },
    },
    { characters: opp },
  );

describe('ST01-012 Monkey.D.Luffy', () => {
  it('[Rush]: can attack the turn it is played', () => {
    const g = luffy(0, [], { played: true });
    expect(attackers(g)).toContain(at(g, 'p1', 'characters', L));
  });

  it('[Rush] does not let a rested Luffy attack', () => {
    const g = luffy(0, [], { played: true, rested: true });
    expect(attackers(g)).not.toContain(at(g, 'p1', 'characters', L));
  });

  it('with 2 DON!!: the opponent cannot activate a [Blocker] (4000)', () => {
    const g = luffy(2, [BL.b4000]);
    hitLeader(g, at(g, 'p1', 'characters', L));
    expect(blockers(g)).toEqual([]);
  });

  it('with 2 DON!!: no [Blocker] of any power, including a 7000 one', () => {
    const g = luffy(2, [BL.b5000, 'ST02-013', BL.b3000]);
    hitLeader(g, at(g, 'p1', 'characters', L));
    expect(blockers(g)).toEqual([]);
  });

  it('with 2 DON!!: the Leader is hit (6000+2000 power vs 5000) and loses 1 Life', () => {
    const g = luffy(2, [BL.b5000]);
    hitLeader(g, at(g, 'p1', 'characters', L));
    passBlock(g);
    endBattle(g);
    expect(g.zone('p2', 'life')).toHaveLength(2);
  });

  it('with only 1 DON!!: [Blocker] is allowed', () => {
    const g = luffy(1, [BL.b5000]);
    hitLeader(g, at(g, 'p1', 'characters', L));
    expect(kind(g)).toBe('block');
    expect(canBlockWith(g, at(g, 'p2', 'characters', BL.b5000))).toBe(true);
  });

  it('with no DON!! (Rush only): [Blocker] is allowed', () => {
    const g = luffy(0, [BL.b4000], { played: true });
    hitLeader(g, at(g, 'p1', 'characters', L));
    expect(canBlockWith(g, at(g, 'p2', 'characters', BL.b4000))).toBe(true);
  });

  it('Q&A: another Character attacking afterwards can be blocked', () => {
    const g = luffy(2, [BL.b4000], {}, [VN.c3]);
    hitLeader(g, at(g, 'p1', 'characters', L));
    passBlock(g);
    endBattle(g);
    hitLeader(g, at(g, 'p1', 'characters', VN.c3));
    expect(canBlockWith(g, at(g, 'p2', 'characters', BL.b4000))).toBe(true);
  });

  it('3 DON!! (at least 2) also suppresses [Blocker]', () => {
    const g = luffy(3, [BL.b4000]);
    hitLeader(g, at(g, 'p1', 'characters', L));
    expect(blockers(g)).toEqual([]);
  });
});
