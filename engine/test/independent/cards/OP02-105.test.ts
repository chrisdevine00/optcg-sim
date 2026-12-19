/**
 * OP02-105 Tashigi (Navy Character, cost 3, 5000, <Slash>, no Counter).
 * "[DON!! x1] [When Attacking] Give up to 1 of your opponent's Characters -3 cost during this turn."
 * Scenery: vanilla Characters OP02-060 (V.c1), OP01-012 (V.c2), OP01-023 (V.c3), OP01-018 (V.c4),
 * OP02-006 (V.c5).
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attackLeader,
  C,
  choose,
  chooseNone,
  cost,
  drive,
  endTurn,
  kind,
  mine,
  noDefence,
  offeredCards,
  V,
} from './helpers-op02-ind-g5.ts';

const T = C.tashigi;
const tas = (g: TestGame) => g.find('p1', 'characters', T);
const game = (don = 1, p2: object = { characters: [V.c5] }, p1: object = {}) =>
  mine({ characters: [{ card: T, don }], ...p1 }, p2);

describe('OP02-105 Tashigi: [DON!! x1] [When Attacking] opponent Character -3 cost this turn', () => {
  it('with 1 DON!!: a cost 5 Character becomes cost 2', () => {
    const g = game();
    attackLeader(g, tas(g));
    choose(g, [g.find('p2', 'characters', V.c5)]);
    expect(cost(g, g.find('p2', 'characters', V.c5))).toBe(2);
  });

  it('without a DON!!: no choice is offered and the cost stays 5', () => {
    const g = game(0);
    attackLeader(g, tas(g));
    expect(kind(g)).toBe('block');
    expect(cost(g, g.find('p2', 'characters', V.c5))).toBe(5);
  });

  it('a cost 3 Character goes to cost 0', () => {
    const g = game(1, { characters: [V.c3] });
    attackLeader(g, tas(g));
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(cost(g, g.find('p2', 'characters', V.c3))).toBe(0);
  });

  it('a cost 1 Character stays at 0 (no negative cost)', () => {
    const g = game(1, { characters: [V.c1] });
    attackLeader(g, tas(g));
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(cost(g, g.find('p2', 'characters', V.c1))).toBe(0);
  });

  it('"up to 1": choosing nothing changes nothing', () => {
    const g = game();
    attackLeader(g, tas(g));
    chooseNone(g);
    expect(cost(g, g.find('p2', 'characters', V.c5))).toBe(5);
  });

  it('only one of two Characters is reduced', () => {
    const g = game(1, { characters: [V.c5, V.c4] });
    attackLeader(g, tas(g));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(1);
    expect(cost(g, g.find('p2', 'characters', V.c5))).toBe(5);
  });

  it('only opposing Characters are offered', () => {
    const g = game(1, { characters: [V.c5] }, { characters: [{ card: T, don: 1 }, V.c2] });
    attackLeader(g, tas(g));
    expect(offeredCards(g)).toEqual([V.c5]);
  });

  it('the reduction ends with the turn', () => {
    const g = game();
    attackLeader(g, tas(g));
    choose(g, [g.find('p2', 'characters', V.c5)]);
    noDefence(g);
    endTurn(g);
    expect(cost(g, g.find('p2', 'characters', V.c5))).toBe(5);
  });

  it('with nothing to target the attack just goes on', () => {
    const g = game(1, {});
    attackLeader(g, tas(g));
    drive(g, 'p1');
    expect(kind(g)).toBe('block');
  });

  it('2 DON!! given is still -3 (not doubled)', () => {
    const g = game(2);
    attackLeader(g, tas(g));
    choose(g, [g.find('p2', 'characters', V.c5)]);
    expect(cost(g, g.find('p2', 'characters', V.c5))).toBe(2);
  });
});
