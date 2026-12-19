/**
 * OP05-071 Bepo (Character, Purple, cost 3, 5000, no Counter, Heart Pirates / Minks).
 *
 * Card text: "[When Attacking] If your opponent has more DON!! cards on their field than you, give up
 * to 1 of your opponent's Characters −2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import { attack, endTurn } from '../helpers.ts';
import { choiceCards, choose, chooseNone, decision, mine, SC } from './helpers-op05-ind-g3.ts';

const ME = 'OP05-071';
function go(myDon: number, oppDon: number, opp: object[] | string[] = [SC.c4, SC.c5]) {
  const g = mine(
    { characters: [ME], costArea: { active: myDon, rested: 0 } },
    { characters: opp as never, costArea: { active: oppDon, rested: 0 } },
  );
  attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
  return g;
}

describe('OP05-071 Bepo', () => {
  it('opponent has more DON!!: a chosen Character gets -2000 (6000 -> 4000)', () => {
    const g = go(3, 4);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(g.power(g.find('p2', 'characters', SC.c4))).toBe(4000);
  });

  it('equal DON!!: no effect', () => {
    const g = go(4, 4);
    expect(decision(g)?.kind).not.toBe('choose');
    expect(g.power(g.find('p2', 'characters', SC.c4))).toBe(6000);
  });

  it('fewer DON!! on their side: no effect', () => {
    const g = go(5, 4);
    expect(decision(g)?.kind).not.toBe('choose');
  });

  it('"up to 1": choosing none changes nothing', () => {
    const g = go(3, 4);
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', SC.c4))).toBe(6000);
    expect(g.power(g.find('p2', 'characters', SC.c5))).toBe(7000);
  });

  it('only one Character gets -2000', () => {
    const g = go(3, 4);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(g.power(g.find('p2', 'characters', SC.c5))).toBe(7000);
  });

  it('only opposing Characters are offered (no Leader, no own Character)', () => {
    const g = mine(
      { characters: [ME, SC.c2], costArea: { active: 3, rested: 0 } },
      { characters: [SC.c4], costArea: { active: 4, rested: 0 } },
    );
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    expect(choiceCards(g)).toEqual([SC.c4]);
  });

  it('"during this turn": the power is back next turn', () => {
    const g = go(3, 4);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    // finish the attack and the turn
    for (let i = 0; i < 6 && decision(g)?.player === 'p2'; i++) {
      const a = g
        .legal()
        .find((x) => x.type === 'block' || x.type === 'endCounter' || x.type === 'trigger');
      if (!a) break;
      g.act(
        a.type === 'block'
          ? { type: 'block', blocker: null }
          : a.type === 'trigger'
            ? { type: 'trigger', activate: false }
            : { type: 'endCounter' },
      );
    }
    endTurn(g);
    expect(g.power(g.find('p2', 'characters', SC.c4))).toBe(6000);
  });

  it('DON!! given to the opponent cards count: 3 vs 3 + 1 given', () => {
    const g = mine(
      { characters: [ME], costArea: { active: 3, rested: 0 } },
      {
        characters: [SC.c4],
        costArea: { active: 3, rested: 0 },
        leader: { card: 'ST01-001', don: 1 },
      },
    );
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    expect(choiceCards(g)).toEqual([SC.c4]);
  });
});
