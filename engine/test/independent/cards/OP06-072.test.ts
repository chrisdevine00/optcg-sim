/**
 * OP06-072 Cosette (Character, Purple, cost 1, 0 power, Counter +1000, {Kingdom of GERMA}).
 *
 * Card text: "If your Leader has the [GERMA 66] type and the number of DON!! cards on your field is at
 * least 2 less than the number on your opponent's field, this Character gains [Blocker]."
 *
 * Rules: a continuous effect evaluated whenever the keyword matters; DON!! on the field includes
 * rested DON!! (CR 3-9). Q&A (OP06-072): if the opponent's [When Attacking] effect reduces the
 * opponent's DON!! so the condition no longer holds, the [Blocker] cannot be activated.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  fieldDon,
  act,
  attack,
  blockers,
  chars,
  decision,
  drive,
  kind,
  LD,
  noDefence,
  startTheirs,
  trash,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-072';

function defend(
  mine: { active: number; rested: number },
  opp = { active: 10, rested: 0 },
  leader?: string,
) {
  const g = startTheirs({ p1: { characters: [ID] }, mineDon: mine, oppDon: opp, leader });
  attack(g, g.leader('p2'), g.leader('p1'));
  return g;
}

describe('OP06-072 Cosette: [Blocker] while my Leader is GERMA 66 and my DON!! is at least 2 less', () => {
  it('2 less (8 v 10): Cosette can block', () => {
    const g = defend({ active: 8, rested: 0 });
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ID)]);
  });

  it('3 less (7 v 10): Cosette can block', () => {
    const g = defend({ active: 7, rested: 0 });
    expect(blockers(g)).toHaveLength(1);
  });

  it('only 1 less (9 v 10): no Blocker', () => {
    const g = defend({ active: 9, rested: 0 });
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([]);
  });

  it('equal DON!! (10 v 10): no Blocker', () => {
    const g = defend({ active: 10, rested: 0 });
    expect(blockers(g)).toEqual([]);
  });

  it('more DON!! than the opponent: no Blocker', () => {
    const g = defend({ active: 10, rested: 0 }, { active: 5, rested: 0 });
    expect(blockers(g)).toEqual([]);
  });

  it('the Leader must have the GERMA 66 type: with another Leader and 8 v 10 there is no Blocker', () => {
    const g = defend({ active: 8, rested: 0 }, { active: 10, rested: 0 }, LD.kaido);
    expect(blockers(g)).toEqual([]);
  });

  it('rested DON!! count: 2 active + 6 rested = 8 v 10 gives the Blocker', () => {
    const g = defend({ active: 2, rested: 6 });
    expect(blockers(g)).toHaveLength(1);
  });

  it('Q&A spirit: the count is live. When the opponent returns a DON!! (10 -> 9) the gap is 1 and the Blocker is gone', () => {
    // The opponent's Judge uses its [Activate: Main] DON!! -1 before attacking.
    const g = startTheirs({
      p1: { characters: [ID] },
      p2: { characters: ['OP06-062'] },
      mineDon: { active: 8, rested: 0 },
    });
    activate(g, g.find('p2', 'characters', 'OP06-062'));
    drive(g);
    expect(fieldDon(g, 'p2')).toBe(9);
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([]);
  });

  it("it blocks for real: the attack is redirected to Cosette, who is K.O.'d (0 power)", () => {
    const g = defend({ active: 8, rested: 0 });
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ID) });
    noDefence(g);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([ID]);
    expect(decision(g)?.kind).toBe('main');
  });
});
