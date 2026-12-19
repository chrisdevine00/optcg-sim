/**
 * EB01-001 Kouzuki Oden (Leader, Green/Red, 5000, 4 Life, {Land of Wano}/{Kouzuki Clan}).
 *
 * Card text (cards/data):
 *   "All of your [Land of Wano] type Character cards without a Counter have a +1000 Counter,
 *    according to the rules. [DON!! x1] [When Attacking] If you have a [Land of Wano] type
 *    Character with a cost of 5 or more, this Leader gains +1000 power until the start of your
 *    next turn."
 *
 * Q&A (qa_eb01.txt) Q1: the +1000 stays after the Character is gone (it is "until the start of your
 * next turn", the condition is only checked when the effect resolves).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  C,
  endBattle,
  inst,
  LD,
  myTurn,
  passBlock,
  passCounter,
  side,
  sideP,
  T,
  theirTurn,
  X,
} from './helpers-eb01-ind-g1.ts';
import { canCounterWith, useCounter } from './kit.ts';

const ME = 'EB01-001';

/** p1's turn: the Leader (with `don` DON!! given) attacks p2's rested Character. */
function ownTurn(opts: { don?: number; chars?: string[]; hand?: string[] } = {}) {
  return myTurn(
    sideP({ card: ME, don: opts.don ?? 1 }, C.gordon, {
      characters: opts.chars ?? [T.wano5],
      hand: opts.hand ?? [],
    }),
    side(LD.luffy, C.mohji, { characters: [{ card: C.c3, rested: true }] }),
  );
}

describe('EB01-001 Kouzuki Oden: Counter +1000 for Land of Wano Characters without one', () => {
  it('a {Land of Wano} Character in hand with no printed Counter has a Counter of +1000', () => {
    const g = theirTurn(side(ME, C.gordon, { hand: [T.wanoNoCounter3] }), side(LD.luffy, C.mohji));
    const c = g.find('p1', 'hand', T.wanoNoCounter3);
    expect(g.card(c).counter).toBe(1000);
  });

  it('it can be used as a Counter and boosts the defending Leader by 1000', () => {
    const g = theirTurn(
      side(ME, C.gordon, { hand: [T.wanoNoCounter3] }),
      side(LD.luffy, C.mohji, { characters: [C.c4] }),
    );
    attack(g, g.find('p2', 'characters', C.c4), g.leader('p1'));
    passBlock(g);
    const c = g.find('p1', 'hand', T.wanoNoCounter3);
    expect(canCounterWith(g, c)).toBe(true);
    useCounter(g, c, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('a Land of Wano Character that already has a Counter keeps its own value (2000, not 3000)', () => {
    const g = theirTurn(side(ME, C.gordon, { hand: [C.otama] }), side(LD.luffy, C.mohji));
    expect(g.card(g.find('p1', 'hand', C.otama)).counter).toBe(2000);
  });

  it('a Character that is not {Land of Wano} and has no Counter gets nothing', () => {
    const g = theirTurn(side(ME, C.gordon, { hand: [C.noCounter6] }), side(LD.luffy, C.mohji));
    const v = g.card(g.find('p1', 'hand', C.noCounter6)).counter;
    expect(v ?? 0).toBe(0);
  });

  it('an Event or Stage card is not a Character card: no Counter value from this effect', () => {
    const g = theirTurn(side(ME, C.gordon, { hand: [X.stage] }), side(LD.luffy, C.mohji));
    const v = g.card(g.find('p1', 'hand', X.stage)).counter;
    expect(v ?? 0).toBe(0);
  });

  it('[DON!! x1] [When Attacking]: with a cost-5 {Land of Wano} Character the Leader gains +1000', () => {
    const g = ownTurn();
    expect(g.power(g.leader('p1'))).toBe(6000); // 5000 + 1 DON!!
    attack(g, g.leader('p1'), inst(g, 'p2', 'characters', C.c3));
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('cost 4 or less is not enough: a cost-3 {Land of Wano} Character gives no boost', () => {
    const g = ownTurn({ chars: [T.wano3] });
    attack(g, g.leader('p1'), inst(g, 'p2', 'characters', C.c3));
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('the Character must be {Land of Wano}: a cost-6 Character of another type gives no boost', () => {
    const g = ownTurn({ chars: [C.c6] });
    attack(g, g.leader('p1'), inst(g, 'p2', 'characters', C.c3));
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('[DON!! x1] is required: with no DON!! given there is no boost', () => {
    const g = ownTurn({ don: 0 });
    attack(g, g.leader('p1'), inst(g, 'p2', 'characters', C.c3));
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Q1: the boost lasts until the start of my next turn, even if the Character is gone', () => {
    const g = myTurn(
      sideP({ card: ME, don: 1 }, C.gordon, {
        characters: [{ card: T.wano5, rested: true }],
        deck: Array.from({ length: 15 }, () => C.gordon),
      }),
      side(LD.luffy, C.mohji, { characters: [C.c6] }),
    );
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(g.power(g.leader('p1'))).toBe(7000);
    endBattle(g);
    act(g, { type: 'endTurn' });
    // p2's turn: p2's Character K.O.s the rested Yamato (cost 5).
    attack(g, inst(g, 'p2', 'characters', C.c6), inst(g, 'p1', 'characters', T.wano5));
    passBlock(g);
    passCounter(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.power(g.leader('p1'))).toBe(6000); // DON!! gives nothing on p2's turn; +1000 remains
  });
});
