/**
 * ST02-013 Eustass"Captain"Kid (Green Character, cost 7, 7000, no Counter, [Blocker]).
 * "[Blocker] [DON!! x1] [End of Your Turn] Set this Character as active."
 * Official Q&A: it is mandatory; nothing happens if he is already active.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  blockers,
  blockWith,
  chars,
  endBattle,
  endTurn,
  hitLeader,
  kind,
  pos,
  theyHitLeader,
  VN,
} from './helpers-st0109-ind-g1.ts';

const K = 'ST02-013';

const kid = (don: number, rested: boolean, who: 'p1' | 'p2' = 'p1') =>
  pos(
    { characters: [{ card: K, don, rested }], costArea: { active: 10 - don, rested: 0 } },
    { characters: [VN.c4] },
    who,
  );

describe('ST02-013 Eustass"Captain"Kid', () => {
  it('[Blocker]: blocks an attack on my Leader, survives a 6000 attacker (7000 power) and is rested', () => {
    const g = pos({ characters: [K] }, { characters: [VN.c4] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', K)]);
    blockWith(g, at(g, 'p1', 'characters', K));
    expect(chars(g, 'p1')).toEqual([K]);
    expect(g.card(at(g, 'p1', 'characters', K)).rested).toBe(true);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('with 1 DON!!: a rested Kid is set active at the end of my turn', () => {
    const g = kid(1, true);
    endTurn(g);
    expect(g.card(at(g, 'p1', 'characters', K)).rested).toBe(false);
  });

  it('without DON!!: a rested Kid stays rested at the end of my turn', () => {
    const g = kid(0, true);
    endTurn(g);
    expect(g.card(at(g, 'p1', 'characters', K)).rested).toBe(true);
  });

  it("Q&A: mandatory, nothing is asked of me; the game simply moves to the opponent's turn", () => {
    const g = kid(1, true);
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(kind(g)).toBe('main');
  });

  it('Q&A: an already active Kid with 1 DON!! just stays active', () => {
    const g = kid(1, false);
    endTurn(g);
    expect(g.card(at(g, 'p1', 'characters', K)).rested).toBe(false);
  });

  it("after attacking (rested) with 1 DON!!, Kid is active again and can block on the opponent's turn", () => {
    const g = pos(
      { characters: [{ card: K, don: 1 }], costArea: { active: 9, rested: 0 } },
      { characters: [VN.c4] },
    );
    hitLeader(g, at(g, 'p1', 'characters', K));
    endBattle(g);
    expect(g.card(at(g, 'p1', 'characters', K)).rested).toBe(true);
    endTurn(g);
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', K)]);
  });

  it('after attacking with no DON!!, Kid stays rested and cannot block next turn', () => {
    const g = pos({ characters: [K] }, { characters: [VN.c4] });
    hitLeader(g, at(g, 'p1', 'characters', K));
    endBattle(g);
    endTurn(g);
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
    expect(blockers(g)).toEqual([]);
  });

  it('works with 2 DON!! given (x1 is "at least 1")', () => {
    const g = kid(2, true);
    endTurn(g);
    expect(g.card(at(g, 'p1', 'characters', K)).rested).toBe(false);
  });

  it('a rested Kid is not a legal blocker', () => {
    const g = kid(0, true, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
    expect(blockers(g)).toEqual([]);
  });
});
