/** P-108 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, PLAIN_BLUE, setMost } from './helpers.ts';
import { attacked, char, koByBattle } from './helpers-st37.ts';

const ID = 'P-108';

describe('P-108 Monkey.D.Luffy', () => {
  it('is a [Blocker]', () => {
    const g = attacked({ leader: PLAIN_BLUE, characters: [ID] });
    expect(g.isLegal({ type: 'block', blocker: char(g, 'p1', ID), player: 'p1' })).toBe(true);
  });
  it('[On K.O.] sets up to 2 rested DON!! as active', () => {
    const g = koByBattle({ leader: PLAIN_BLUE, costArea: { active: 1, rested: 3 } }, ID);
    setMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
  });
  it('with no rested DON!! nothing is asked', () => {
    const g = koByBattle({ leader: PLAIN_BLUE, costArea: { active: 2, rested: 0 } }, ID);
    expectDecision(g, 'main', 'p2');
  });
});
