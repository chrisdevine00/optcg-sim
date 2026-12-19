/**
 * OP01-064 Alvida (Blue Character, cost 2, 3000, Counter +2000, {Buggy Pirates}).
 * Card text: "[DON!! x1] [When Attacking] You may trash 1 card from your hand: Return up to 1 of your
 * opponent's Characters with a cost of 3 or less to the owner's hand."
 * Q&A: a Character returned this way can have its Counter used during that same battle.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  attack,
  canCounterWith,
  chars,
  choose,
  chooseNone,
  decline,
  endBattle,
  hand,
  kind,
  offered,
  pos,
  trash,
  VN,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-064';
const swing = (g: ReturnType<typeof pos>) =>
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
const board = (h: string[], p2: Parameters<typeof pos>[1] = {}, don = 1) =>
  pos({ hand: h, characters: [{ card: U, don }] }, p2);

describe('OP01-064 Alvida', () => {
  it('trashing a card from hand returns an opponent Character with cost 3 to its owner’s hand', () => {
    const g = board([VN.c8], { characters: [VN.c3] });
    swing(g);
    expect(kind(g)).toBe('optional');
    accept(g);
    choose(g, [at(g, 'p1', 'hand', VN.c8)]);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(trash(g)).toEqual([VN.c8]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(hand(g, 'p2')).toEqual([VN.c3]);
  });

  it('any card can be trashed as the cost (an Event, for example)', () => {
    const g = board(['OP01-056'], { characters: [VN.c1] });
    swing(g);
    accept(g);
    choose(g, [at(g, 'p1', 'hand', 'OP01-056')]);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(trash(g)).toEqual(['OP01-056']);
    expect(hand(g, 'p2')).toEqual([VN.c1]);
  });

  it('only cost 3 or less is offered: a cost 4 Character is not', () => {
    const g = board([VN.c8], { characters: [VN.c4, VN.c2, VN.c3] });
    swing(g);
    accept(g);
    choose(g, [at(g, 'p1', 'hand', VN.c8)]);
    expect(offered(g)).toEqual([VN.c2, VN.c3].sort());
  });

  it('"You may": declining returns nothing and trashes nothing', () => {
    const g = board([VN.c8], { characters: [VN.c1] });
    swing(g);
    decline(g);
    expect(trash(g)).toEqual([]);
    expect(hand(g)).toEqual([VN.c8]);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
  });

  it('"up to 1": after paying the cost you may return no Character', () => {
    const g = board([VN.c8], { characters: [VN.c1] });
    swing(g);
    accept(g);
    choose(g, [at(g, 'p1', 'hand', VN.c8)]);
    chooseNone(g);
    expect(trash(g)).toEqual([VN.c8]);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
  });

  it('"up to 1": only one Character is returned even with two eligible', () => {
    const g = board([VN.c8], { characters: [VN.c1, VN.c2] });
    swing(g);
    accept(g);
    choose(g, [at(g, 'p1', 'hand', VN.c8)]);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
    expect(hand(g, 'p2')).toEqual([VN.c1]);
  });

  it('needs [DON!! x1]: with no DON!! attached nothing is offered', () => {
    const g = board([VN.c8], { characters: [VN.c1] }, 0);
    swing(g);
    expect(kind(g)).not.toBe('optional');
    expect(g.decider).toBe('p2');
    endBattle(g);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(hand(g)).toEqual([VN.c8]);
  });

  it('with an empty hand the cost cannot be paid: no Character is returned', () => {
    const g = board([], { characters: [VN.c1] });
    swing(g);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(chars(g, 'p2')).toEqual([VN.c1]);
  });

  it('your own Characters are not offered', () => {
    const g = pos(
      { hand: [VN.c8], characters: [{ card: U, don: 1 }, VN.c1] },
      { characters: [VN.c2] },
    );
    swing(g);
    accept(g);
    choose(g, [at(g, 'p1', 'hand', VN.c8)]);
    expect(offered(g)).toEqual([VN.c2]);
  });

  it('Q&A: the returned Character’s Counter can be used by the opponent in that same battle', () => {
    const g = board([VN.c8], { characters: [VN.c3] });
    swing(g);
    accept(g);
    choose(g, [at(g, 'p1', 'hand', VN.c8)]);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    act(g, { type: 'block', blocker: null });
    expect(kind(g)).toBe('counter');
    expect(g.decider).toBe('p2');
    expect(canCounterWith(g, at(g, 'p2', 'hand', VN.c3))).toBe(true);
  });
});
