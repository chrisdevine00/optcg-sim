/**
 * OP06-067 Vinsmoke Yonji (Character, Purple, cost 4, 5000, Counter +1000, {The Vinsmoke Family}/
 * {GERMA 66}, [Blocker]).
 *
 * Card text: "If the number of DON!! cards on your field is equal to or less than the number on your
 * opponent's field, this Character gains +1000 power. [Blocker]"
 *
 * Rules: a continuous effect evaluated all the time; DON!! on the field includes rested DON!! and
 * DON!! given to cards (CR 3-9); it applies on both players' turns.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  blockers,
  act,
  decision,
  noDefence,
  start,
  startTheirs,
  V,
  chars,
  trash,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-067';

describe("OP06-067 Vinsmoke Yonji: +1000 power while my DON!! is not more than the opponent's", () => {
  it('equal DON!! (10 v 10): 6000', () => {
    const g = start({ p1: { characters: [ID] } });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });

  it('fewer DON!! (7 v 10): 6000', () => {
    const g = start({ p1: { characters: [ID] }, mineDon: { active: 7, rested: 0 } });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });

  it('more DON!! (10 v 9): base 5000', () => {
    const g = start({ p1: { characters: [ID] }, oppDon: { active: 9, rested: 0 } });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });

  it('rested DON!! count: 2 active + 8 rested v 10 is equal, so 6000', () => {
    const g = start({ p1: { characters: [ID] }, mineDon: { active: 2, rested: 8 } });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });

  it('DON!! given to a card count as on my field: 4 in the cost area + 5 given = 9 v 8, so 5000', () => {
    const g = start({
      p1: { leader: { card: 'OP06-042', don: 5 }, characters: [ID] },
      mineDon: { active: 4, rested: 0 },
      oppDon: { active: 8, rested: 0 },
    });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });

  it("it applies on the opponent's turn too", () => {
    const g = startTheirs({ p1: { characters: [ID] } });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });

  it('only this Character gets the +1000: another Character stays at its printed power', () => {
    const g = start({ p1: { characters: [ID, V.c3] } });
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('[Blocker]: it can block an attack on my Leader', () => {
    const g = startTheirs({ p1: { characters: [ID] } });
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ID)]);
  });

  it('as a blocker with +1000 (6000) it survives a 5000 attack', () => {
    const g = startTheirs({ p1: { characters: [ID] } });
    attack(g, g.leader('p2'), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ID) });
    noDefence(g);
    expect(chars(g)).toEqual([ID]);
    expect(decision(g)?.kind).toBe('main');
  });

  it("as a blocker without the bonus (5000, more DON!!) it is K.O.'d by a 5000 attack", () => {
    const g = startTheirs({ p1: { characters: [ID] }, oppDon: { active: 9, rested: 0 } });
    attack(g, g.leader('p2'), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ID) });
    noDefence(g);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([ID]);
  });
});
