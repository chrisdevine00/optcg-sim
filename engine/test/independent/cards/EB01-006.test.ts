/**
 * EB01-006 Tony Tony.Chopper (Character, Red, cost 3, 4000, Counter +1000, {Animal}/{Straw Hat Crew}).
 *
 * Card text (cards/data):
 *   "[Blocker] [DON!! x2] [When Attacking] Give up to 1 of your opponent's Characters -3000 power
 *    during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  atMain,
  attack,
  blockers,
  C,
  choiceCards,
  choose,
  chooseNone,
  endBattle,
  inst,
  kind,
  LD,
  myTurn,
  offered,
  side,
  theirTurn,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-006';

function field(don: number) {
  return myTurn(
    side(LD.luffy, C.gordon, { characters: [{ card: ME, don }] }),
    side(LD.kaido, C.mohji, { characters: [C.c3, C.c5] }),
  );
}

describe('EB01-006 Tony Tony.Chopper', () => {
  it('[Blocker]: can be chosen to block an attack on the Leader', () => {
    const g = theirTurn(
      side(LD.luffy, C.gordon, { characters: [ME] }),
      side(LD.kaido, C.mohji, { characters: [C.c4] }),
    );
    attack(g, inst(g, 'p2', 'characters', C.c4), g.leader('p1'));
    expect(blockers(g)).toEqual([inst(g, 'p1', 'characters', ME)]);
  });

  it('[DON!! x2] [When Attacking]: with 2 DON!! an opponent Character gets -3000', () => {
    const g = field(2);
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    if (offered(g, 'p1')) accept(g);
    choose(g, [inst(g, 'p2', 'characters', C.c5)]);
    expect(g.power(inst(g, 'p2', 'characters', C.c5))).toBe(4000);
    expect(g.power(inst(g, 'p2', 'characters', C.c3))).toBe(5000);
  });

  it('3 DON!! (more than x2) still works', () => {
    const g = field(3);
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    choose(g, [inst(g, 'p2', 'characters', C.c3)]);
    expect(g.power(inst(g, 'p2', 'characters', C.c3))).toBe(2000);
  });

  it('1 DON!!: not enough, the effect does not fire', () => {
    const g = field(1);
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    expect(kind(g)).toBe('block');
    expect(g.power(inst(g, 'p2', 'characters', C.c5))).toBe(7000);
  });

  it('0 DON!!: the effect does not fire', () => {
    const g = field(0);
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    expect(kind(g)).toBe('block');
  });

  it("targets only the opponent's Characters (not their Leader, not my own)", () => {
    const g = field(2);
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    expect(choiceCards(g)).toEqual([C.c3, C.c5].sort());
  });

  it('"up to 1": may choose nothing', () => {
    const g = field(2);
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    chooseNone(g);
    expect(g.power(inst(g, 'p2', 'characters', C.c5))).toBe(7000);
    expect(kind(g)).toBe('block');
  });

  it('"during this turn": the -3000 stays after the battle', () => {
    const g = field(2);
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    choose(g, [inst(g, 'p2', 'characters', C.c5)]);
    endBattle(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(inst(g, 'p2', 'characters', C.c5))).toBe(4000);
  });
});
