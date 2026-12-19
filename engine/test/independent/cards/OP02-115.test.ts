/**
 * OP02-115 Monkey.D.Garp (Navy Character, cost 2, 3000, Counter +2000, <Strike>).
 * "[DON!! x2] [When Attacking] K.O. up to 1 of your opponent's Characters with a cost of 0."
 * Scenery: OP02-112 Bell-mere (-1 cost, so Mohji costs 0), OP02-121 Kuzan ([Your Turn] opposing
 * Characters -5 cost); vanilla Characters OP02-060 (V.c1, cost 1), OP01-012 (V.c2, cost 2), OP01-023
 * (V.c3, cost 3), OP02-007 (V.c6, cost 6).
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attackLeader,
  bellmere,
  C,
  choose,
  chooseNone,
  chars,
  kind,
  mine,
  noDefence,
  offeredCards,
  trash,
  V,
} from './helpers-op02-ind-g5.ts';

const G = C.garp;
const garp = (g: TestGame) => g.find('p1', 'characters', G);
const game = (don: number, p1: object, p2: object) =>
  mine({ characters: [{ card: G, don }, ...((p1 as { chars?: string[] }).chars ?? [])] }, p2);

describe('OP02-115 Monkey.D.Garp: [DON!! x2] [When Attacking] K.O. up to 1 cost 0 Character', () => {
  it('with 2 DON!!: K.O.s a Character reduced to cost 0 (Bell-mere on Mohji)', () => {
    const g = game(2, { chars: [C.bellmere] }, { characters: [V.c1, V.c3] });
    bellmere(g, g.find('p2', 'characters', V.c1), g.find('p1', 'characters', C.bellmere));
    attackLeader(g, garp(g));
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(trash(g, 'p2')).toEqual([V.c1]);
  });

  it('with only 1 DON!! given the effect does not fire (Mohji at cost 0 survives)', () => {
    const g = game(1, { chars: [C.bellmere] }, { characters: [V.c1] });
    bellmere(g, g.find('p2', 'characters', V.c1), g.find('p1', 'characters', C.bellmere));
    attackLeader(g, garp(g));
    expect(kind(g)).toBe('block');
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });

  it('a cost 1 Character is not a legal target: no choice is offered', () => {
    const g = game(2, {}, { characters: [V.c1] });
    attackLeader(g, garp(g));
    expect(kind(g)).toBe('block');
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });

  it('with several Characters only the cost 0 ones are offered (Kuzan: cost 3 -> 0, cost 6 -> 1)', () => {
    const g = mine({ characters: [{ card: G, don: 2 }, C.kuzan] }, { characters: [V.c3, V.c6] });
    attackLeader(g, garp(g));
    expect(offeredCards(g)).toEqual([V.c3]);
  });

  it('"up to 1": choosing nobody K.O.s nothing', () => {
    const g = mine({ characters: [{ card: G, don: 2 }, C.kuzan] }, { characters: [V.c3] });
    attackLeader(g, garp(g));
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('only 1 of 2 cost 0 Characters is K.O.d', () => {
    const g = mine({ characters: [{ card: G, don: 2 }, C.kuzan] }, { characters: [V.c1, V.c2] });
    attackLeader(g, garp(g));
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });

  it('it is the current cost that counts: a printed cost 2 Character at 0 is K.O.d', () => {
    const g = mine({ characters: [{ card: G, don: 2 }, C.kuzan] }, { characters: [V.c2] });
    attackLeader(g, garp(g));
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('only Characters, not Leaders: with no other Character, nothing is offered', () => {
    const g = game(2, {}, {});
    attackLeader(g, garp(g));
    expect(kind(g)).toBe('block');
  });

  it('after the K.O. the attack on the Leader goes on and takes a Life card', () => {
    const g = mine({ characters: [{ card: G, don: 2 }, C.kuzan] }, { characters: [V.c1] });
    attackLeader(g, garp(g));
    choose(g, [g.find('p2', 'characters', V.c1)]);
    noDefence(g);
    expect(g.life('p2')).toBe(3);
  });

  it('3 DON!! given still fires (at least 2)', () => {
    const g = mine({ characters: [{ card: G, don: 3 }, C.kuzan] }, { characters: [V.c1] });
    attackLeader(g, garp(g));
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toEqual([]);
  });
});
