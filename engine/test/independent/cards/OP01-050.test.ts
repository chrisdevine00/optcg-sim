/**
 * OP01-050 Penguin (Green Character, cost 3, 2000, Counter +1000, {Heart Pirates}).
 * Card text: "[Blocker] [On Play] If you don't have [Shachi], play up to 1 [Shachi] from your hand."
 * Q&A: [Shachi & Penguin] (ST10-008) is not the same card name as [Shachi].
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  blockWith,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  pos,
  settleEmptyPick,
  playFromHand,
  S3,
  sorted,
  VN,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-050';

describe('OP01-050 Penguin', () => {
  it('[Blocker]: can redirect an attack on the Leader', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c1] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c1), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', U)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(g.life('p1')).toBe(3);
  });

  it('[On Play]: with no [Shachi] on your field, plays [Shachi] from hand', () => {
    const g = pos({ hand: [U, S3.shachi] });
    playFromHand(g, U);
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', S3.shachi)]);
    expect(sorted(chars(g))).toEqual(sorted([U, S3.shachi]));
    expect(hand(g)).toEqual([]);
  });

  it('[On Play]: if you already have [Shachi] (even rested) nothing is played', () => {
    const g = pos({ hand: [U, S3.shachi], characters: [{ card: S3.shachi, rested: true }] });
    playFromHand(g, U);
    expect(kind(g)).not.toBe('choose');
    expect(atMain(g, 'p1')).toBe(true);
    expect(hand(g)).toEqual([S3.shachi]);
    expect(chars(g)).toHaveLength(2);
  });

  it('"up to 1": may decline to play [Shachi]', () => {
    const g = pos({ hand: [U, S3.shachi] });
    playFromHand(g, U);
    if (kind(g) === 'choose') chooseNone(g);
    // Declining is only possible when the engine offers the choice; if it auto-played, the
    // "up to" wording was not honoured.
    expect(hand(g)).toEqual([S3.shachi]);
    expect(chars(g)).toEqual([U]);
  });

  it('with no [Shachi] in hand nothing happens', () => {
    const g = pos({ hand: [U, VN.c3] });
    playFromHand(g, U);
    settleEmptyPick(g);
    expect(hand(g)).toEqual([VN.c3]);
    expect(chars(g)).toEqual([U]);
  });

  it('Q&A: [Shachi & Penguin] in hand is not [Shachi]: it is not played', () => {
    const g = pos({ hand: [U, S3.shachiPenguin, 'ST10-008'] });
    playFromHand(g, U);
    settleEmptyPick(g);
    expect(hand(g).sort()).toEqual(['ST10-008', S3.shachiPenguin].sort());
    expect(chars(g)).toEqual([U]);
  });

  it('"up to 1": with two [Shachi] in hand only one is played', () => {
    const g = pos({ hand: [U, S3.shachi, S3.shachi] });
    playFromHand(g, U);
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', S3.shachi)]);
    expect(chars(g).filter((c) => c === S3.shachi)).toHaveLength(1);
    expect(hand(g)).toEqual([S3.shachi]);
  });

  it('an opponent’s [Shachi] does not count as yours: you still play yours', () => {
    const g = pos({ hand: [U, S3.shachi] }, { characters: [S3.shachi] });
    playFromHand(g, U);
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', S3.shachi)]);
    expect(chars(g)).toContain(S3.shachi);
    expect(hand(g)).toEqual([]);
  });

  it('only [Shachi] is searched for: a different Character in hand is untouched', () => {
    const g = pos({ hand: [U, VN.c1, S3.shachi] });
    playFromHand(g, U);
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', S3.shachi)]);
    expect(hand(g)).toEqual([VN.c1]);
  });
});
