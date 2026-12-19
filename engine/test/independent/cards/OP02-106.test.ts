/**
 * OP02-106 Tsuru (Navy Character, cost 1, 0 power, Counter +2000, <Wisdom>).
 * "[On Play] Give up to 1 of your opponent's Characters -2 cost during this turn."
 * Official Q&A (OP02-121 Kuzan): a cost 6 Character reduced to 1 by Kuzan and then to 0 by this
 * -2 returns to 4 if Kuzan leaves (the reductions add up: 6 - 5 - 2, shown as 0).
 * Scenery: vanilla Characters OP02-060 (V.c1, cost 1), OP01-012 (V.c2), OP01-023 (V.c3), OP01-018
 * (V.c4), OP02-006 (V.c5); OP02-121 Kuzan.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  C,
  chars,
  cost,
  donOf,
  endTurn,
  mine,
  offeredCards,
  passBlock,
  passCounter,
  play,
  playAndChoose,
  theirs,
  useCounter,
  V,
} from './helpers-op02-ind-g5.ts';

const TS = C.tsuru;

function game(p2: object = { characters: [V.c4] }, p1: object = {}) {
  return mine({ hand: [TS], ...p1 }, p2);
}

describe('OP02-106 Tsuru: [On Play] opponent Character -2 cost this turn', () => {
  it('playing Tsuru (1 DON!!) lets you give a cost 4 Character -2 cost: it becomes 2', () => {
    const g = game();
    playAndChoose(g, g.find('p1', 'hand', TS), [g.find('p2', 'characters', V.c4)]);
    expect(chars(g)).toEqual([TS]);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(2);
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('"up to 1": choosing nothing leaves the cost alone', () => {
    const g = game();
    playAndChoose(g, g.find('p1', 'hand', TS), []);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(4);
    expect(chars(g)).toEqual([TS]);
  });

  it('only 1 of 2 Characters is reduced', () => {
    const g = game({ characters: [V.c4, V.c5] });
    playAndChoose(g, g.find('p1', 'hand', TS), [g.find('p2', 'characters', V.c5)]);
    expect(cost(g, g.find('p2', 'characters', V.c5))).toBe(3);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it('a cost 1 Character goes to 0, not below', () => {
    const g = game({ characters: [V.c1] });
    playAndChoose(g, g.find('p1', 'hand', TS), [g.find('p2', 'characters', V.c1)]);
    expect(cost(g, g.find('p2', 'characters', V.c1))).toBe(0);
  });

  it("only the opponent's Characters are offered (not your own, not Leaders)", () => {
    const g = game({ characters: [V.c4] }, { characters: [V.c3] });
    play(g, g.find('p1', 'hand', TS));
    expect(offeredCards(g)).toEqual([V.c4]);
  });

  it('with no opposing Character Tsuru is just played', () => {
    const g = game({});
    playAndChoose(g, g.find('p1', 'hand', TS), []);
    expect(chars(g)).toEqual([TS]);
  });

  it("the reduction lasts only this turn: cost 4 again on the opponent's turn", () => {
    const g = game();
    playAndChoose(g, g.find('p1', 'hand', TS), [g.find('p2', 'characters', V.c4)]);
    endTurn(g);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it('Q&A (Kuzan): cost 5 -5 (Kuzan) -2 (Tsuru) shows cost 0', () => {
    const g = game({ characters: [V.c5] }, { characters: [C.kuzan] });
    expect(cost(g, g.find('p2', 'characters', V.c5))).toBe(0);
    playAndChoose(g, g.find('p1', 'hand', TS), [g.find('p2', 'characters', V.c5)]);
    expect(cost(g, g.find('p2', 'characters', V.c5))).toBe(0);
  });

  it('Q&A (Kuzan): a cost 8 Character under Kuzan (3) and Tsuru (1) is cost 1', () => {
    const g = game({ characters: [V.c8] }, { characters: [C.kuzan] });
    playAndChoose(g, g.find('p1', 'hand', TS), [g.find('p2', 'characters', V.c8)]);
    expect(cost(g, g.find('p2', 'characters', V.c8))).toBe(1);
  });

  it('it is a 0 power Character; Counter +2000 from the hand stops a 5000 Leader attack on a 5000 Leader', () => {
    const g = theirs({ hand: [TS] });
    expect(g.card(g.find('p1', 'hand', TS)).cost).toBe(1);
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', TS), g.leader('p1'));
    passCounter(g);
    expect(g.life('p1')).toBe(4);
  });
});
