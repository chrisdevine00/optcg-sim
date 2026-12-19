/**
 * OP01-046 Denjiro (Green Character, cost 5, 7000, {Land of Wano}/{The Akazaya Nine}).
 * Card text: "[DON!! x1] [When Attacking] If your Leader is [Kouzuki Oden], set up to 2 of your
 * DON!! cards as active."
 * Q&A: Denjiro may attack when the Leader is not [Kouzuki Oden]; nothing happens then.
 */
import { describe, expect, it } from 'vitest';
import {
  activeDon,
  act,
  at,
  atMain,
  attack,
  endBattle,
  kind,
  L3,
  LD,
  optionChoices,
  pos,
  restedDon,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-046';
const board = (leader: string, don: number, active = 2, rested = 4) =>
  pos({ leader, characters: [{ card: U, don }], costArea: { active, rested } }, {});
const swing = (g: ReturnType<typeof board>) =>
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
const pickCount = (g: ReturnType<typeof board>, n: number) =>
  act(g, { type: 'pick', choice: { option: String(n) } });

describe('OP01-046 Denjiro', () => {
  it('with a [Kouzuki Oden] Leader and 1 DON!! attached, attacking lets you set 2 DON!! active', () => {
    const g = board(L3.oden, 1);
    swing(g);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(optionChoices(g).sort()).toEqual(['0', '1', '2']);
    pickCount(g, 2);
    expect(activeDon(g, 'p1')).toBe(4);
    expect(restedDon(g, 'p1')).toBe(2);
  });

  it('"up to 2": setting only 1 DON!! active is allowed', () => {
    const g = board(L3.oden, 1);
    swing(g);
    pickCount(g, 1);
    expect(activeDon(g, 'p1')).toBe(3);
    expect(restedDon(g, 'p1')).toBe(3);
  });

  it('"up to 2": setting 0 is allowed', () => {
    const g = board(L3.oden, 1);
    swing(g);
    pickCount(g, 0);
    expect(activeDon(g, 'p1')).toBe(2);
    expect(restedDon(g, 'p1')).toBe(4);
  });

  it('with only 1 rested DON!! it can set at most 1 (and never more than the rested ones)', () => {
    const g = board(L3.oden, 1, 5, 1);
    swing(g);
    if (kind(g) === 'choose') {
      expect(optionChoices(g)).not.toContain('2');
      pickCount(g, 1);
    }
    expect(activeDon(g, 'p1')).toBe(6);
    expect(restedDon(g, 'p1')).toBe(0);
  });

  it('with no rested DON!! nothing can be set active', () => {
    const g = board(L3.oden, 1, 6, 0);
    swing(g);
    if (kind(g) === 'choose') expect(optionChoices(g).filter((o) => o !== '0')).toEqual([]);
    expect(activeDon(g, 'p1')).toBe(6);
  });

  it('needs DON!! x1: with no DON!! attached the effect does not happen', () => {
    const g = board(L3.oden, 0);
    swing(g);
    expect(kind(g)).not.toBe('choose');
    expect(g.decider).toBe('p2');
    expect(activeDon(g, 'p1')).toBe(2);
  });

  it('[DON!! x1] means at least 1: with 2 DON!! attached it still works', () => {
    const g = board(L3.oden, 2, 2, 3);
    swing(g);
    expect(kind(g)).toBe('choose');
    pickCount(g, 2);
    expect(activeDon(g, 'p1')).toBe(4);
  });

  it('Q&A: with a Leader that is not [Kouzuki Oden] it can still attack but nothing happens', () => {
    const g = board(LD.yamato, 1);
    swing(g);
    expect(kind(g)).not.toBe('choose');
    expect(g.decider).toBe('p2');
    endBattle(g);
    expect(activeDon(g, 'p1')).toBe(2);
    expect(restedDon(g, 'p1')).toBe(4);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('works for the other Leader named [Kouzuki Oden] (EB01-001) too', () => {
    const g = board('EB01-001', 1);
    swing(g);
    expect(kind(g)).toBe('choose');
    pickCount(g, 2);
    expect(activeDon(g, 'p1')).toBe(4);
  });
});
