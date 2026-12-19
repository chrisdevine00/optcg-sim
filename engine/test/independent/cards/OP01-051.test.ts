/**
 * OP01-051 Eustass"Captain"Kid (Green Character, cost 8, 8000, {Kid Pirates}/{Supernovas}).
 * Card text: "[DON!! x1] [Opponent's Turn] If this Character is rested, your opponent cannot attack any
 * card other than the Character [Eustass"Captain"Kid]. [Activate: Main] [Once Per Turn] You may rest
 * this Character: Play up to 1 Character card with a cost of 3 or less from your hand."
 * Q&A: with two [Eustass"Captain"Kid] on the field the opponent may attack any card named that.
 * Q&A: the effect may be used by resting this Character with no cost 3 or less Character in hand.
 * Q&A: "You may rest this Character:" can be used on the turn it was played.
 */
import { describe, expect, it } from 'vitest';
import { attackTargets } from '../helpers.ts';
import {
  activate,
  at,
  canActivate,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  offered,
  pos,
  sorted,
  VN,
} from './helpers-op01-ind-g3.ts';

const K = 'OP01-051';

describe('OP01-051 Eustass"Captain"Kid: [Activate: Main]', () => {
  it('rests Kid and plays a Character with cost 3 or less from hand', () => {
    const g = pos({ hand: [VN.c3], characters: [K] });
    activate(g, at(g, 'p1', 'characters', K));
    choose(g, [at(g, 'p1', 'hand', VN.c3)]);
    expect(g.card(at(g, 'p1', 'characters', K)).rested).toBe(true);
    expect(sorted(chars(g))).toEqual(sorted([K, VN.c3]));
    expect(hand(g)).toEqual([]);
  });

  it('cost 3 is the boundary: a cost 4 Character is not offered', () => {
    const g = pos({ hand: [VN.c4, VN.c3, VN.c1], characters: [K] });
    activate(g, at(g, 'p1', 'characters', K));
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c3].sort());
  });

  it('"up to 1": plays nothing if declined, but Kid is still rested (the rest is the cost)', () => {
    const g = pos({ hand: [VN.c3], characters: [K] });
    activate(g, at(g, 'p1', 'characters', K));
    chooseNone(g);
    expect(hand(g)).toEqual([VN.c3]);
    expect(g.card(at(g, 'p1', 'characters', K)).rested).toBe(true);
  });

  it('Q&A: it can be used to rest Kid when no Character with cost 3 or less is in hand', () => {
    const g = pos({ hand: [VN.c4], characters: [K] });
    expect(canActivate(g, at(g, 'p1', 'characters', K))).toBe(true);
    activate(g, at(g, 'p1', 'characters', K));
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.card(at(g, 'p1', 'characters', K)).rested).toBe(true);
    expect(hand(g)).toEqual([VN.c4]);
  });

  it('Q&A: it can be activated on the turn Kid was played', () => {
    const g = pos({ hand: [VN.c2], characters: [{ card: K, playedThisTurn: true }] });
    expect(canActivate(g, at(g, 'p1', 'characters', K))).toBe(true);
    activate(g, at(g, 'p1', 'characters', K));
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(chars(g)).toHaveLength(2);
  });

  it('cannot be activated while Kid is rested (the rest cost cannot be paid)', () => {
    const g = pos({ hand: [VN.c2], characters: [{ card: K, rested: true }] });
    expect(canActivate(g, at(g, 'p1', 'characters', K))).toBe(false);
  });

  it('[Once Per Turn]: each Kid is usable once: a used Kid is rested, the other copy is still usable', () => {
    // Each copy of Kid has its own use; a used copy is rested and cannot pay the rest cost again.
    const g = pos({ hand: [VN.c2, VN.c1], characters: [K, K] });
    activate(g, at(g, 'p1', 'characters', K, 0));
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(canActivate(g, at(g, 'p1', 'characters', K, 0))).toBe(false);
    expect(canActivate(g, at(g, 'p1', 'characters', K, 1))).toBe(true);
  });
});

describe('OP01-051 Eustass"Captain"Kid: [DON!! x1] [Opponent\'s Turn]', () => {
  const theirTurn = (
    kidOpts: { rested: boolean; don: number },
    extra: Parameters<typeof pos>[0] = {},
  ) =>
    pos(
      {
        characters: [
          { card: K, rested: kidOpts.rested, don: kidOpts.don },
          ...(extra.characters ?? []),
        ],
      },
      { characters: [VN.c3] },
      'p2',
    );
  const targets = (g: ReturnType<typeof pos>) => attackTargets(g, at(g, 'p2', 'characters', VN.c3));

  it('rested Kid with 1 DON!!: the opponent can attack only Kid (not the Leader)', () => {
    const g = theirTurn({ rested: true, don: 1 });
    expect(targets(g)).toEqual([at(g, 'p1', 'characters', K)]);
  });

  it('also stops attacks on other rested Characters', () => {
    const g = theirTurn({ rested: true, don: 1 }, { characters: [{ card: VN.c1, rested: true }] });
    expect(targets(g)).toEqual([at(g, 'p1', 'characters', K)]);
  });

  it('without DON!! attached the effect is off: the Leader and a rested Character can be attacked', () => {
    const g = theirTurn({ rested: true, don: 0 }, { characters: [{ card: VN.c1, rested: true }] });
    expect(targets(g)).toContain(g.leader('p1'));
    expect(targets(g)).toContain(at(g, 'p1', 'characters', VN.c1));
  });

  it('an active Kid does not restrict attacks: the Leader can be attacked and Kid cannot', () => {
    const g = theirTurn({ rested: false, don: 1 });
    expect(targets(g)).toEqual([g.leader('p1')]);
  });

  it('Q&A: with two [Eustass"Captain"Kid] the opponent can attack any card with that name', () => {
    const g = pos(
      {
        characters: [
          { card: K, rested: true, don: 1 },
          { card: K, rested: true },
          { card: VN.c1, rested: true },
        ],
      },
      { characters: [VN.c3] },
      'p2',
    );
    const t = targets(g).sort();
    expect(t).toEqual([at(g, 'p1', 'characters', K, 0), at(g, 'p1', 'characters', K, 1)].sort());
  });
});
