/**
 * OP01-047 Trafalgar Law (Green Character, cost 5, 6000, {Heart Pirates}/{Supernovas}).
 * Card text: "[Blocker] [On Play] You may return 1 Character to your hand: Play up to 1 Character card
 * with a cost of 3 or less from your hand."
 * Q&A: the Character returned by this effect can be the one played afterwards.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  atMain,
  blockWith,
  chars,
  choose,
  chooseNone,
  decline,
  hand,
  kind,
  pos,
  playFromHand,
  S3,
  VN,
} from './helpers-op01-ind-g3.ts';

const U = S3.law;
const sorted = (a: (string | null)[]) => [...a].sort();

/** Play Law (cost 5), accept the optional cost, and stop at the cost pick. */
function playAndAccept(g: ReturnType<typeof pos>) {
  playFromHand(g, U);
  expect(kind(g)).toBe('optional');
  accept(g);
}

describe('OP01-047 Trafalgar Law', () => {
  it('[Blocker]: redirects an attack on the Leader to Law', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c1] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c1), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', U)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(g.life('p1')).toBe(3);
  });

  it('[On Play]: returning a Character lets you play a cost 3 Character from hand', () => {
    const g = pos({ hand: [U, VN.c3], characters: [VN.c1] });
    playAndAccept(g);
    choose(g, [at(g, 'p1', 'characters', VN.c1)]);
    choose(g, [at(g, 'p1', 'hand', VN.c3)]);
    expect(sorted(chars(g))).toEqual(sorted([U, VN.c3]));
    expect(hand(g)).toEqual([VN.c1]);
  });

  it('Q&A: the Character returned can be played again by the same effect', () => {
    const g = pos({ hand: [U], characters: [VN.c3] });
    playAndAccept(g);
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(hand(g)).toEqual([VN.c3]);
    choose(g, [at(g, 'p1', 'hand', VN.c3)]);
    expect(sorted(chars(g))).toEqual(sorted([U, VN.c3]));
    expect(hand(g)).toEqual([]);
  });

  it('only Characters with cost 3 or less are offered: the cost 4 and the Event are not', () => {
    const g = pos({ hand: [U, VN.c4, VN.c3, VN.c1, 'OP01-056'], characters: [VN.c2] });
    playAndAccept(g);
    choose(g, [at(g, 'p1', 'characters', VN.c2)]);
    expect(kind(g)).toBe('choose');
    const offeredNow = g
      .legal()
      .flatMap((a) =>
        a.type === 'pick' && typeof a.choice === 'string' ? [g.card(a.choice).card] : [],
      );
    expect(sorted(offeredNow)).toEqual(sorted([VN.c3, VN.c1, VN.c2]));
  });

  it('the cost 4 Character that was returned cannot be played by the effect', () => {
    const g = pos({ hand: [U], characters: [VN.c4] });
    playAndAccept(g);
    choose(g, [at(g, 'p1', 'characters', VN.c4)]);
    // Nothing legal to play: the effect ends and the Character stays in hand.
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g)).toEqual([VN.c4]);
    expect(chars(g)).toEqual([U]);
  });

  it('"up to 1": only one Character is played even if several are eligible', () => {
    const g = pos({ hand: [U, VN.c3, VN.c2, VN.c1], characters: [VN.c1] });
    playAndAccept(g);
    choose(g, [at(g, 'p1', 'characters', VN.c1)]);
    choose(g, [at(g, 'p1', 'hand', VN.c3)]);
    expect(sorted(chars(g))).toEqual(sorted([U, VN.c3]));
    expect(hand(g)).toHaveLength(3);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('"up to 1": may play nothing, the returned Character stays in hand', () => {
    const g = pos({ hand: [U, VN.c3], characters: [VN.c1] });
    playAndAccept(g);
    choose(g, [at(g, 'p1', 'characters', VN.c1)]);
    chooseNone(g);
    expect(chars(g)).toEqual([U]);
    expect(sorted(hand(g))).toEqual(sorted([VN.c3, VN.c1]));
  });

  it('"You may": declining the cost returns nothing and plays nothing', () => {
    const g = pos({ hand: [U, VN.c3], characters: [VN.c1] });
    playFromHand(g, U);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(sorted(chars(g))).toEqual(sorted([U, VN.c1]));
    expect(hand(g)).toEqual([VN.c3]);
  });

  it('only your own Characters can be returned, not the opponent’s', () => {
    const g = pos({ hand: [U, VN.c3], characters: [VN.c1] }, { characters: [VN.c2] });
    playAndAccept(g);
    const offeredNow = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(offeredNow).not.toContain(at(g, 'p2', 'characters', VN.c2));
    expect(offeredNow).toContain(at(g, 'p1', 'characters', VN.c1));
  });
});
