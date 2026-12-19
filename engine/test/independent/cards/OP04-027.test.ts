/**
 * OP04-027 Daddy Masterson (Green Character, cost 4, 5000, no Counter, <Ranged>, {Former Navy}/{East Blue}).
 * "[DON!! x1] [End of Your Turn] Set this Character as active."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  don,
  endTurnSetDon,
  finishBattle,
  isRested,
  pos,
  S,
} from './helpers-op04-ind-g2.ts';

const M = 'OP04-027';
const mine = (extra: object = {}, don1 = 1, restedMasterson = true, costActive = 9) =>
  pos(
    {
      characters: [{ card: M, rested: restedMasterson, don: don1 }],
      costArea: { active: costActive, rested: 0 },
      ...extra,
    },
    {},
  );

describe('OP04-027 Daddy Masterson', () => {
  it('rested with 1 DON!! attached: set active at the end of your turn', () => {
    const g = mine();
    expect(isRested(g, at(g, 'p1', 'characters', M))).toBe(true);
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p1', 'characters', M))).toBe(false);
  });

  it('rested with 0 DON!! attached: stays rested', () => {
    const g = mine({}, 0, true, 10);
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p1', 'characters', M))).toBe(true);
  });

  it('rested with 2 DON!! attached (x1 means at least 1): set active', () => {
    const g = mine({}, 2, true, 8);
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p1', 'characters', M))).toBe(false);
  });

  it('DON!! on the Leader instead of Masterson does not count', () => {
    const g = pos(
      {
        leader: { card: 'ST01-001', don: 1 },
        characters: [{ card: M, rested: true }],
        costArea: { active: 9, rested: 0 },
      },
      {},
    );
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p1', 'characters', M))).toBe(true);
  });

  it('real flow: give 1 DON!!, attack (rests it), and it is active again after the End Phase', () => {
    const g = pos({ characters: [M] }, {});
    const m = at(g, 'p1', 'characters', M);
    act(g, { type: 'giveDon', target: m });
    attack(g, m, g.leader('p2'));
    finishBattle(g);
    expect(isRested(g, m)).toBe(true);
    act(g, { type: 'endTurn' });
    expect(isRested(g, m)).toBe(false);
  });

  it('real flow without a DON!!: attacks, stays rested at the end of the turn', () => {
    const g = pos({ characters: [M] }, {});
    const m = at(g, 'p1', 'characters', M);
    attack(g, m, g.leader('p2'));
    finishBattle(g);
    act(g, { type: 'endTurn' });
    expect(isRested(g, m)).toBe(true);
  });

  it('does not set other rested Characters active', () => {
    const g = mine({
      characters: [
        { card: M, rested: true, don: 1 },
        { card: S.c3, rested: true },
      ],
    });
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p1', 'characters', S.c3))).toBe(true);
    expect(isRested(g, at(g, 'p1', 'characters', M))).toBe(false);
  });

  it('is not set active before the End Phase (still rested in the Main Phase after attacking)', () => {
    const g = pos({ characters: [{ card: M, don: 1 }], costArea: { active: 9, rested: 0 } }, {});
    const m = at(g, 'p1', 'characters', M);
    attack(g, m, g.leader('p2'));
    finishBattle(g);
    expect(isRested(g, m)).toBe(true);
  });

  it('no DON!! cost: the DON!! stays attached and the cost area is unchanged', () => {
    const g = mine();
    endTurnSetDon(g);
    expect(g.card(at(g, 'p1', 'characters', M)).don).toBe(1);
    expect(don(g, 'p1').active).toBe(9);
  });
});
