/**
 * OP02-042 Yamato (Green Character, cost 4, 6000, {Land of Wano}).
 * "Also treat this card's name as [Kouzuki Oden] according to the rules."
 * "[On Play] Rest up to 1 of your opponent's Characters with a cost of 6 or less."
 * Q&A: a Character such as Yamato makes [Kouzuki Toki] (and [Kouzuki Oden]-checking effects) work.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  blockers,
  choose,
  chooseNone,
  don,
  isRested,
  kind,
  LD2,
  N,
  offeredIds,
  playFromHand,
  pos,
  rested,
} from './helpers-op02-ind-g2.ts';

const Y = 'OP02-042';
const TOKI = 'OP02-031';

const play = (p2: object = {}, p1: object = {}) => {
  const g = pos({ hand: [Y], ...p1 }, p2);
  playFromHand(g, Y);
  return g;
};

describe('OP02-042 Yamato', () => {
  it('[On Play]: rests an opponent Character with a cost of 6 or less; costs 4', () => {
    const g = play({ characters: [N.c6] });
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', N.c6)]);
    expect(isRested(g, at(g, 'p2', 'characters', N.c6))).toBe(true);
    expect(don(g, 'p1')).toEqual({ active: 6, rested: 4 });
  });

  it('"cost of 6 or less": cost 6 is offered, cost 7 and 8 are not', () => {
    const g = play({ characters: [N.c5, N.c6, N.c7, N.c8] });
    expect(offeredIds(g)).toEqual([N.c5, N.c6].sort());
  });

  it('"up to 1": may rest nothing', () => {
    const g = play({ characters: [N.c3] });
    chooseNone(g);
    expect(isRested(g, at(g, 'p2', 'characters', N.c3))).toBe(false);
  });

  it('"up to 1": rests only one of two eligible Characters', () => {
    const g = play({ characters: [N.c3, N.c4] });
    choose(g, [at(g, 'p2', 'characters', N.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', N.c3))).toBe(false);
  });

  it('only opponent Characters are offered (not your own, not the Leader)', () => {
    const g = play({ characters: [N.c3] }, { characters: [N.c2] });
    expect(offeredIds(g)).toEqual([N.c3]);
  });

  it('a rested Character can still be chosen (and stays rested); an active one is rested', () => {
    const g = play({ characters: [rested(N.c3), N.c4] });
    expect(offeredIds(g)).toContain(N.c4);
    choose(g, [at(g, 'p2', 'characters', N.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', N.c4))).toBe(true);
  });

  it('with no opponent Character the play just resolves', () => {
    const g = play({});
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([Y]);
  });

  it('is treated as [Kouzuki Oden]: it gives [Kouzuki Toki] [Blocker]', () => {
    const g = pos({ characters: [TOKI, Y] }, { characters: [N.c5] }, 'p2');
    attack(g, at(g, 'p2', 'characters', N.c5), g.leader('p1'));
    expect(blockers(g)).toContain(at(g, 'p1', 'characters', TOKI));
  });

  it('control: Toki with only a [Kouzuki Oden] Leader (no Character named Oden) has no Blocker', () => {
    const g = pos({ leader: LD2.odenLeader, characters: [TOKI] }, { characters: [N.c5] }, 'p2');
    attack(g, at(g, 'p2', 'characters', N.c5), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });
});
