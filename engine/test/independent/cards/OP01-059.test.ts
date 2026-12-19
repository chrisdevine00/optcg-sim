/**
 * OP01-059 BE-BENG!! (Green Event, cost 3, {Land of Wano}).
 * Card text: "[Main] You may trash 1 "Land of Wano" type card from your hand: Set up to 1 of your
 * "Land of Wano" type Character cards with a cost of 3 or less as active."
 * Q&A: the Character set active this way can attack again.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  atMain,
  attack,
  canAttackAny,
  choose,
  chooseNone,
  decline,
  endBattle,
  hand,
  kind,
  offered,
  pos,
  playFromHand,
  restedDon,
  S3,
  trash,
  VN,
} from './helpers-op01-ind-g3.ts';

const E = S3.bebeng;
const W = S3.otama; // {Land of Wano}, cost 1
const isRested = (g: ReturnType<typeof pos>, card: string) =>
  g.card(at(g, 'p1', 'characters', card)).rested;

/** Play BE-BENG!!, accept the optional cost and stop at the card pick. */
function playAndPay(g: ReturnType<typeof pos>) {
  playFromHand(g, E);
  expect(kind(g)).toBe('optional');
  accept(g);
}

describe('OP01-059 BE-BENG!!', () => {
  it('trashing a {Land of Wano} card from hand sets a rested {Land of Wano} Character active', () => {
    const g = pos({ hand: [E, W], characters: [{ card: S3.otama, rested: true }] });
    playAndPay(g);
    choose(g, [at(g, 'p1', 'hand', W)]);
    choose(g, [at(g, 'p1', 'characters', S3.otama)]);
    expect(isRested(g, S3.otama)).toBe(false);
    expect(trash(g)).toContain(W);
    expect(hand(g)).toEqual([]);
  });

  it('costs 3 DON!! and the Event goes to the trash', () => {
    const g = pos({ hand: [E, W], characters: [{ card: S3.otama, rested: true }] });
    playAndPay(g);
    choose(g, [at(g, 'p1', 'hand', W)]);
    choose(g, [at(g, 'p1', 'characters', S3.otama)]);
    expect(restedDon(g, 'p1')).toBe(3);
    expect(trash(g).sort()).toEqual([E, W].sort());
  });

  it('only {Land of Wano} cards of the hand can be trashed: a plain Character is not offered', () => {
    const g = pos({ hand: [E, W, VN.c3], characters: [{ card: S3.otama, rested: true }] });
    playAndPay(g);
    expect(offered(g)).toEqual([W]);
  });

  it('another BE-BENG!! (type {Land of Wano}) is a legal card to trash', () => {
    const g = pos({ hand: [E, E], characters: [{ card: S3.otama, rested: true }] });
    playAndPay(g);
    expect(offered(g)).toEqual([E]);
    choose(g, [at(g, 'p1', 'hand', E)]);
    choose(g, [at(g, 'p1', 'characters', S3.otama)]);
    expect(isRested(g, S3.otama)).toBe(false);
  });

  it('cost 3 is the boundary: a cost 4 {Land of Wano} Character is not offered', () => {
    const g = pos({
      hand: [E, W],
      characters: [
        { card: S3.oden4, rested: true },
        { card: S3.otama, rested: true },
      ],
    });
    playAndPay(g);
    choose(g, [at(g, 'p1', 'hand', W)]);
    expect(offered(g)).toEqual([S3.otama]);
  });

  it('a non-{Land of Wano} Character is not offered', () => {
    const g = pos({ hand: [E, W], characters: [{ card: VN.c1, rested: true }] });
    playAndPay(g);
    choose(g, [at(g, 'p1', 'hand', W)]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(isRested(g, VN.c1)).toBe(true);
  });

  it('"You may": declining the cost sets nothing active and trashes nothing', () => {
    const g = pos({ hand: [E, W], characters: [{ card: S3.otama, rested: true }] });
    playFromHand(g, E);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(isRested(g, S3.otama)).toBe(true);
    expect(hand(g)).toEqual([W]);
  });

  it('with no {Land of Wano} card in hand the cost cannot be paid: nothing is set active', () => {
    const g = pos({ hand: [E, VN.c1], characters: [{ card: S3.otama, rested: true }] });
    playFromHand(g, E);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(isRested(g, S3.otama)).toBe(true);
    expect(hand(g)).toEqual([VN.c1]);
  });

  it('"up to 1": may set no Character active (the cost is still paid)', () => {
    const g = pos({ hand: [E, W], characters: [{ card: S3.otama, rested: true }] });
    playAndPay(g);
    choose(g, [at(g, 'p1', 'hand', W)]);
    chooseNone(g);
    expect(isRested(g, S3.otama)).toBe(true);
    expect(trash(g)).toContain(W);
  });

  it('Q&A: the Character set active can attack again', () => {
    const g = pos({ hand: [E, W], characters: [S3.otama] });
    const otama = at(g, 'p1', 'characters', S3.otama);
    attack(g, otama, g.leader('p2'));
    endBattle(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(canAttackAny(g, otama)).toBe(false);
    playAndPay(g);
    choose(g, [at(g, 'p1', 'hand', W)]);
    choose(g, [otama]);
    expect(isRested(g, S3.otama)).toBe(false);
    expect(canAttackAny(g, otama)).toBe(true);
  });
});
