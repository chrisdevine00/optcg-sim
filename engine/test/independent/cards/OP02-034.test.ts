/**
 * OP02-034 Tony Tony.Chopper (Green Character, cost 2, 2000, Counter +2000, {Animal}/{FILM}/
 * {Straw Hat Crew}).
 * "[DON!! x1] [When Attacking] Rest up to 1 of your opponent's Characters with a cost of 2 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  choose,
  chooseNone,
  isRested,
  kind,
  N,
  offeredIds,
  passBlock,
  pos,
  finishBattle,
} from './helpers-op02-ind-g2.ts';

const C = 'OP02-034';
const withDon = (n: number) => ({ card: C, don: n });
const board = (n: number, opp: string[]) =>
  pos({ characters: [withDon(n)], costArea: { active: 10 - n, rested: 0 } }, { characters: opp });
const swing = (g: ReturnType<typeof board>) =>
  attack(g, at(g, 'p1', 'characters', C), g.leader('p2'));

describe('OP02-034 Tony Tony.Chopper', () => {
  it('with 1 DON!! given: rests an opponent Character with cost 2 or less when attacking', () => {
    const g = board(1, [N.c2]);
    swing(g);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', N.c2)]);
    expect(isRested(g, at(g, 'p2', 'characters', N.c2))).toBe(true);
  });

  it('"cost of 2 or less": cost 1 and 2 are offered, cost 3 is not', () => {
    const g = board(1, [N.c1, N.c2, N.c3]);
    swing(g);
    expect(offeredIds(g)).toEqual([N.c1, N.c2].sort());
  });

  it('without a DON!! given there is no effect when attacking', () => {
    const g = board(0, [N.c2]);
    swing(g);
    expect(kind(g)).toBe('block');
    passBlock(g);
    expect(isRested(g, at(g, 'p2', 'characters', N.c2))).toBe(false);
  });

  it('[DON!! x1] is "at least 1": 2 DON!! given also works', () => {
    const g = board(2, [N.c2]);
    swing(g);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', N.c2)]);
    expect(isRested(g, at(g, 'p2', 'characters', N.c2))).toBe(true);
  });

  it('"up to 1": may rest nothing', () => {
    const g = board(1, [N.c2]);
    swing(g);
    chooseNone(g);
    expect(isRested(g, at(g, 'p2', 'characters', N.c2))).toBe(false);
  });

  it('rests only 1 of two eligible Characters', () => {
    const g = board(1, [N.c1, N.c2]);
    swing(g);
    choose(g, [at(g, 'p2', 'characters', N.c1)]);
    expect(isRested(g, at(g, 'p2', 'characters', N.c1))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', N.c2))).toBe(false);
  });

  it('only opponent Characters are offered, not your own', () => {
    const g = pos(
      { characters: [withDon(1), N.c1], costArea: { active: 9, rested: 0 } },
      { characters: [N.c2] },
    );
    swing(g);
    expect(offeredIds(g)).toEqual([N.c2]);
  });

  it('with no eligible target the attack simply goes on to the Block Step', () => {
    const g = board(1, [N.c4]);
    swing(g);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('block');
  });

  it('the Character stays rested after the battle (the attack itself fails: 3000 against a 5000 Leader)', () => {
    const g = board(1, [N.c2]);
    swing(g);
    choose(g, [at(g, 'p2', 'characters', N.c2)]);
    passBlock(g);
    finishBattle(g);
    expect(isRested(g, at(g, 'p2', 'characters', N.c2))).toBe(true);
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });
});
