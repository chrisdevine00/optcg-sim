/**
 * OP05-060 Monkey.D.Luffy (Leader, Purple, 5000, 5 Life, Straw Hat Crew).
 *
 * Card text: "[Activate:Main][Once Per Turn] You may add 1 card from the top of your Life cards to
 * your hand: If you have 0 or 3 or more DON!! cards on your field, add up to 1 DON!! card from your
 * DON!! deck and set it as active."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canActivate,
  decision,
  donOf,
  fillN,
  handIds,
  mine,
  LD,
  takeMost,
} from './helpers-op05-ind-g3.ts';
import { PURPLE } from './kit.ts';

const lead = (don: { active: number; rested: number }, p1: object = {}) =>
  mine({ costArea: don, life: [SC_TOP, ...fillN(PURPLE, 4)], ...p1 }, {}, LD.luffy60);
const SC_TOP = 'OP01-012';

describe('OP05-060 Monkey.D.Luffy (Leader)', () => {
  it('3 DON!! on the field: the top Life card goes to hand and 1 DON!! is added active', () => {
    const g = lead({ active: 3, rested: 0 });
    activate(g, g.leader('p1'));
    takeMost(g);
    expect(g.life('p1')).toBe(4);
    expect(handIds(g)).toEqual([SC_TOP]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, deck: 6 });
  });

  it('0 DON!! on the field also satisfies the condition', () => {
    const g = lead({ active: 0, rested: 0 });
    activate(g, g.leader('p1'));
    takeMost(g);
    expect(g.life('p1')).toBe(4);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, deck: 9 });
  });

  it('2 DON!! on the field: the Life card is still added to hand, but no DON!! is added', () => {
    const g = lead({ active: 2, rested: 0 });
    activate(g, g.leader('p1'));
    takeMost(g);
    expect(g.life('p1')).toBe(4);
    expect(handIds(g)).toEqual([SC_TOP]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
  });

  it('1 DON!! on the field: no DON!! added either', () => {
    const g = lead({ active: 0, rested: 1 });
    activate(g, g.leader('p1'));
    takeMost(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 1, deck: 9 });
  });

  it('rested DON!! count towards the 3 (1 active + 2 rested)', () => {
    const g = lead({ active: 1, rested: 2 });
    activate(g, g.leader('p1'));
    takeMost(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 2, deck: 6 });
  });

  it('the added DON!! is active, not rested', () => {
    const g = lead({ active: 0, rested: 3 });
    activate(g, g.leader('p1'));
    takeMost(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 3 });
  });

  it('[Once Per Turn]: a second activation is not offered', () => {
    const g = lead({ active: 3, rested: 0 });
    expect(canActivate(g, g.leader('p1'))).toBe(true);
    activate(g, g.leader('p1'));
    takeMost(g);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('with no Life cards the cost cannot be paid: not activatable', () => {
    const g = mine({ costArea: { active: 3, rested: 0 }, life: [] }, {}, LD.luffy60);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
    expect(decision(g)?.kind).toBe('main');
  });

  it('with an empty DON!! deck the Life card is paid and nothing is added', () => {
    const g = lead({ active: 10, rested: 0 });
    activate(g, g.leader('p1'));
    takeMost(g);
    expect(g.life('p1')).toBe(4);
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, deck: 0 });
  });
});
