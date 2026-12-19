/**
 * ST10-002 Monkey.D.Luffy (Leader, Purple/Red, 6000, 3 Life, {Straw Hat Crew}).
 * "[Activate: Main] [Once Per Turn] If you have 0 DON!! cards on your field or 8 or more DON!! cards
 * on your field, add up to 1 DON!! card from your DON!! deck and set it as active."
 * Official Q&A: "0 DON!! cards on your field" means none in the cost area and none given to cards;
 * at the start of the game (the first turn has DON!! on the field) it cannot be used with 0.
 */
import { describe, expect, it } from 'vitest';
import { scenario } from '../../fixtures/index.ts';
import {
  abilities,
  addDon,
  activate,
  atMain,
  canActivate,
  don,
  endTurn,
  LD,
  onFieldDon,
  pos,
  ST10,
  times,
  VN,
} from './helpers-st10-14-ind-g1.ts';

const U = ST10.luffy;

const withDon = (active: number, rested = 0, p1: Record<string, unknown> = {}) =>
  pos({ leader: U, costArea: { active, rested }, ...p1 }, {});

describe('ST10-002 Monkey.D.Luffy', () => {
  it('with 0 DON!! on the field: adds 1 DON!! from the DON!! deck, set as active', () => {
    const g = withDon(0);
    expect(onFieldDon(g, 'p1')).toBe(0);
    activate(g, g.leader('p1'));
    addDon(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 0, given: 0, deck: 9 });
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('"up to 1": may add none', () => {
    const g = withDon(0);
    activate(g, g.leader('p1'));
    addDon(g, 0);
    expect(don(g, 'p1')).toMatchObject({ active: 0, deck: 10 });
  });

  it('with exactly 8 DON!! on the field: adds 1 active DON!! (the boundary)', () => {
    const g = withDon(3, 5);
    activate(g, g.leader('p1'));
    addDon(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 5, deck: 1 });
  });

  it('with 9 DON!! on the field: still works (8 or more)', () => {
    const g = withDon(9);
    activate(g, g.leader('p1'));
    addDon(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 10, deck: 0 });
  });

  it('with 7 DON!! on the field: cannot be used', () => {
    const g = withDon(7);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('with 1 DON!! on the field: cannot be used', () => {
    const g = withDon(1);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('rested DON!! count as DON!! on the field (8 rested, 0 active)', () => {
    const g = withDon(0, 8);
    activate(g, g.leader('p1'));
    addDon(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 8 });
  });

  it('Q&A: DON!! given to a Character count as on the field, so 0 in the cost area is not "0 DON!!"', () => {
    const g = pos(
      { leader: U, costArea: { active: 0, rested: 0 }, characters: [{ card: VN.c3, don: 1 }] },
      {},
    );
    expect(don(g, 'p1').given).toBe(1);
    expect(onFieldDon(g, 'p1')).toBe(1);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('DON!! given to the Leader are counted: 8 given in total enables it', () => {
    const g = pos({ leader: { card: U, don: 3 }, costArea: { active: 5, rested: 0 } }, {});
    expect(onFieldDon(g, 'p1')).toBe(8);
    activate(g, g.leader('p1'));
    addDon(g, 1);
    expect(don(g, 'p1').deck).toBe(1);
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered, even with 0 DON!!', () => {
    const g = withDon(0);
    activate(g, g.leader('p1'));
    addDon(g, 1);
    // One DON!! on the field now; with 0 it was legal, but the limit blocks a repeat regardless.
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('[Once Per Turn] resets the next turn', () => {
    const g = pos({ leader: U, costArea: { active: 8, rested: 0 } }, { leader: LD.luffy });
    activate(g, g.leader('p1'));
    addDon(g, 1);
    endTurn(g);
    endTurn(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('Q&A: on turn 1 (1 DON!! on the field) it cannot be used', () => {
    const g = scenario({
      turn: 1,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: {
        leader: U,
        deck: times(10, 'ST05-007'),
        life: times(3, 'OP02-060'),
        costArea: { active: 1, rested: 0 },
      },
      p2: { leader: LD.luffy, deck: times(10, 'OP02-060'), life: times(3, 'OP02-060') },
    });
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });
});
