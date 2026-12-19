/**
 * OP02-103 Sengoku (Navy Character, cost 2, 3000, Counter +2000, <Wisdom>).
 * "[DON!! x1] [When Attacking] Give up to 1 of your opponent's Characters -2 cost during this turn."
 * Scenery: OP01-018 (V.c4, cost 4), OP02-060 Mohji (V.c1, cost 1), OP01-012 (V.c2, cost 2),
 * OP01-023 (V.c3, cost 3), all vanilla.
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attackLeader,
  cost,
  drive,
  kind,
  mine,
  noDefence,
  offeredCards,
  V,
  chooseNone,
  choose,
  endTurn,
  C,
} from './helpers-op02-ind-g5.ts';

const S = C.sengoku;
const sen = (g: TestGame) => g.find('p1', 'characters', S);
const game = (don = 1, p2: object = { characters: [V.c4] }, p1: object = {}) =>
  mine({ characters: [{ card: S, don }], ...p1 }, p2);

describe('OP02-103 Sengoku: [DON!! x1] [When Attacking] opponent Character -2 cost this turn', () => {
  it('with 1 DON!! given: a cost 4 Character becomes cost 2', () => {
    const g = game();
    attackLeader(g, sen(g));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(2);
  });

  it('without a DON!! the ability does not fire: no choice, cost stays 4', () => {
    const g = game(0);
    attackLeader(g, sen(g));
    expect(kind(g)).toBe('block');
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it('"up to 1": choosing nothing changes nothing', () => {
    const g = game();
    attackLeader(g, sen(g));
    chooseNone(g);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it('only 1 of 2 Characters is reduced', () => {
    const g = game(1, { characters: [V.c4, V.c3] });
    attackLeader(g, sen(g));
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(cost(g, g.find('p2', 'characters', V.c3))).toBe(1);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it("only the opponent's Characters are offered: not their Leader, not your own Characters", () => {
    const g = game(1, { characters: [V.c4] }, { characters: [{ card: S, don: 1 }, V.c3] });
    attackLeader(g, sen(g));
    expect(offeredCards(g)).toEqual([V.c4]);
  });

  it('a cost 1 Character goes to cost 0 (a cost cannot go below 0)', () => {
    const g = game(1, { characters: [V.c1] });
    attackLeader(g, sen(g));
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(cost(g, g.find('p2', 'characters', V.c1))).toBe(0);
  });

  it('with no opposing Character there is nothing to choose and the attack goes on', () => {
    const g = game(1, {});
    attackLeader(g, sen(g));
    drive(g, 'p1');
    expect(kind(g)).toBe('block');
  });

  it('the reduction is "during this turn": the opponent\'s Character is cost 4 again on their turn', () => {
    const g = game();
    attackLeader(g, sen(g));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    noDefence(g);
    endTurn(g);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it('more DON!! than one still works (2 DON!! given: still -2, not -4)', () => {
    const g = game(2);
    attackLeader(g, sen(g));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(2);
  });
});
