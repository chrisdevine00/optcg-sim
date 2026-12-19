/**
 * OP01-049 Bepo (Green Character, cost 4, 4000, Counter +2000, {Heart Pirates}/{Minks}).
 * Card text: "[DON!! x1] [When Attacking] Play up to 1 "Heart Pirates" type Character card other than
 * [Bepo] with a cost of 4 or less from your hand."
 * Q&A: with 5 Characters, the effect may trash this Bepo to make room; the battle then ends.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  settleEmptyPick,
  chars,
  choose,
  chooseNone,
  endBattle,
  hand,
  kind,
  offered,
  pos,
  S3,
  VN,
  attack,
  sorted,
  trash,
} from './helpers-op01-ind-g3.ts';

const U = S3.bepo;
const swing = (g: ReturnType<typeof pos>) =>
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
const board = (h: string[], don = 1, extra: string[] = []) =>
  pos({ hand: h, characters: [{ card: U, don }, ...extra] }, {});

describe('OP01-049 Bepo', () => {
  it('[DON!! x1] [When Attacking] plays a {Heart Pirates} Character (cost 3) from hand', () => {
    const g = board([S3.shachi]);
    swing(g);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', S3.shachi)]);
    expect(sorted(chars(g))).toEqual(sorted([U, S3.shachi]));
    expect(hand(g)).toEqual([]);
  });

  it('cost 4 is the boundary: [Shachi & Penguin] (cost 4) is offered', () => {
    const g = board([S3.shachiPenguin]);
    swing(g);
    expect(offered(g)).toEqual([S3.shachiPenguin]);
  });

  it('a cost 5 {Heart Pirates} Character (Trafalgar Law) is not offered', () => {
    const g = board([S3.law]);
    swing(g);
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g)).toEqual([S3.law]);
    expect(chars(g)).toEqual([U]);
  });

  it('a Character that is not {Heart Pirates} is not offered', () => {
    const g = board([VN.c3, S3.shachi]);
    swing(g);
    expect(offered(g)).toEqual([S3.shachi]);
  });

  it('"other than [Bepo]": another Bepo in hand is not offered', () => {
    const g = board([S3.bepo, S3.shachi]);
    swing(g);
    expect(offered(g)).toEqual([S3.shachi]);
  });

  it('needs DON!! x1: with no DON!! attached nothing is played', () => {
    const g = board([S3.shachi], 0);
    swing(g);
    expect(kind(g)).not.toBe('choose');
    expect(g.decider).toBe('p2');
    endBattle(g);
    expect(hand(g)).toEqual([S3.shachi]);
  });

  it('"up to 1": may play nothing', () => {
    const g = board([S3.shachi]);
    swing(g);
    chooseNone(g);
    expect(chars(g)).toEqual([U]);
    expect(hand(g)).toEqual([S3.shachi]);
  });

  it('"up to 1": with two eligible cards only one is played', () => {
    const g = board([S3.shachi, S3.shachiPenguin]);
    swing(g);
    choose(g, [at(g, 'p1', 'hand', S3.shachi)]);
    expect(chars(g)).toHaveLength(2);
    expect(hand(g)).toEqual([S3.shachiPenguin]);
  });

  it('Q&A: with 5 Characters Bepo may be trashed to make room; the battle ends with nothing happening', () => {
    const g = board([S3.shachi], 1, [VN.c1, VN.c2, VN.c3, VN.c4]);
    swing(g);
    choose(g, [at(g, 'p1', 'hand', S3.shachi)]);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(trash(g)).toEqual([U]);
    expect(chars(g)).toContain(S3.shachi);
    expect(chars(g)).not.toContain(U);
    // Shachi's own [On Play] asks an (empty) pick.
    settleEmptyPick(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.life('p2')).toBe(3);
  });
});
