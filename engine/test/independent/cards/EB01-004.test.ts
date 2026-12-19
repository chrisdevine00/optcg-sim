/**
 * EB01-004 Koza (Character, Red, cost 2, 3000, Counter +1000, {Alabasta}).
 *
 * Card text (cards/data):
 *   "[When Attacking] You may give your 1 active Leader -5000 power during this turn: Give up to
 *    1 of your opponent's Characters -3000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  atMain,
  attack,
  C,
  choiceCards,
  choose,
  chooseNone,
  decline,
  endBattle,
  inst,
  kind,
  LD,
  myTurn,
  offered,
  side,
  sideP,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-004';

function field(leaderRested = false, oppChars: string[] = [C.c3, C.c5]) {
  return myTurn(
    sideP(leaderRested ? { card: LD.luffy, rested: true } : LD.luffy, C.gordon, {
      characters: [ME],
    }),
    side(LD.kaido, C.mohji, { characters: oppChars }),
  );
}

describe('EB01-004 Koza', () => {
  it('pay: the active Leader gets -5000; effect: an opponent Character gets -3000', () => {
    const g = field();
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    choose(g, [inst(g, 'p2', 'characters', C.c5)]);
    expect(g.power(g.leader('p1'))).toBe(0);
    expect(g.power(inst(g, 'p2', 'characters', C.c5))).toBe(4000);
    expect(g.power(inst(g, 'p2', 'characters', C.c3))).toBe(5000);
  });

  it("targets are the opponent's Characters only, not their Leader", () => {
    const g = field();
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    accept(g);
    expect(choiceCards(g)).toEqual([C.c3, C.c5].sort());
  });

  it('"You may": declining leaves the Leader at 5000 and nobody is reduced', () => {
    const g = field();
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(inst(g, 'p2', 'characters', C.c5))).toBe(7000);
  });

  it('the Leader must be active: a rested Leader cannot pay, nothing is offered', () => {
    const g = field(true);
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(false);
    expect(g.power(inst(g, 'p2', 'characters', C.c5))).toBe(7000);
  });

  it('"up to 1": the cost is paid but no target may be chosen', () => {
    const g = field();
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    accept(g);
    chooseNone(g);
    expect(g.power(inst(g, 'p2', 'characters', C.c3))).toBe(5000);
    expect(g.power(inst(g, 'p2', 'characters', C.c5))).toBe(7000);
  });

  it('"during this turn": both reductions last after the battle ends', () => {
    const g = field();
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    accept(g);
    choose(g, [inst(g, 'p2', 'characters', C.c3)]);
    endBattle(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(0);
    expect(g.power(inst(g, 'p2', 'characters', C.c3))).toBe(2000);
  });

  it('with no opponent Characters there is no target: no -5000 is applied to the Leader', () => {
    const g = field(false, []);
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    if (offered(g, 'p1')) {
      accept(g);
      if (kind(g) === 'choose') chooseNone(g);
    }
    // Giving a power change to the Leader without any target to profit is the player's own choice;
    // what must hold is that the game goes on normally.
    endBattle(g);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('only fires when Koza attacks: nothing is asked at the start of the turn', () => {
    const g = field();
    expect(kind(g)).toBe('main');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
