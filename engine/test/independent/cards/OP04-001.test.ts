/**
 * OP04-001 Nefeltari Vivi (Leader, Blue/Red, 5000, 5 Life, {Alabasta}).
 * "This Leader cannot attack. [Activate:Main] [Once Per Turn] (2) (You may rest the specified
 * number of DON!! cards in your cost area.): Draw 1 card and up to 1 of your Characters gains
 * [Rush] during this turn."
 * Rules: a cost is paid in full or the ability cannot be used; "up to 1" may be zero (CR 8-4-4-1);
 * a Character played this turn cannot attack without [Rush] (CR 3-7-4).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act } from '../helpers.ts';
import {
  attackers,
  canActivate,
  activate,
  canAttackAny,
  choose,
  chooseNone,
  choices,
  count,
  don,
  endTurn,
  fresh,
  kind,
  myTurn,
  SC,
  side,
} from './helpers-op04-ind-g1.ts';

const VIVI = 'OP04-001';

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(VIVI, SC.c1, { characters: [fresh(SC.c3)], costArea: { active: 5, rested: 0 }, ...p1 }),
    side(SC.croc, SC.mohji, { characters: [SC.c1] }),
  );
}

describe('OP04-001 Nefeltari Vivi: cannot attack; [Activate: Main] draw 1 and a Character gains [Rush]', () => {
  it('this Leader cannot attack, even active with no other restriction', () => {
    const g = game();
    expect(canAttackAny(g, g.leader('p1'))).toBe(false);
    expect(attackers(g)).not.toContain(g.leader('p1'));
  });

  it('happy path: draws 1, rests 2 DON!!, and the chosen Character (played this turn) can attack', () => {
    const g = game();
    const marco = g.find('p1', 'characters', SC.c3);
    expect(canAttackAny(g, marco)).toBe(false); // no [Rush] yet
    const handBefore = count(g, 'p1', 'hand');
    activate(g, g.leader('p1'));
    choose(g, [marco]);
    expect(count(g, 'p1', 'hand')).toBe(handBefore + 1);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
    expect(kind(g)).toBe('main');
    expect(canAttackAny(g, marco)).toBe(true);
  });

  it('"up to 1": choosing no Character still draws 1 and pays the cost', () => {
    const g = game();
    activate(g, g.leader('p1'));
    chooseNone(g);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(don(g, 'p1').rested).toBe(2);
    expect(canAttackAny(g, g.find('p1', 'characters', SC.c3))).toBe(false);
  });

  it('only one Character gains [Rush] when two were played this turn', () => {
    const g = game({ characters: [fresh(SC.c3), fresh(SC.c4)] });
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', SC.c3)]);
    expect(canAttackAny(g, g.find('p1', 'characters', SC.c3))).toBe(true);
    expect(canAttackAny(g, g.find('p1', 'characters', SC.c4))).toBe(false);
  });

  it('only my own Characters are offered, not the opponent’s', () => {
    const g = game();
    activate(g, g.leader('p1'));
    const offered = choices(g);
    expect(offered).toEqual([g.find('p1', 'characters', SC.c3)]);
    expect(offered).not.toContain(g.find('p2', 'characters', SC.c1));
  });

  it('[Once Per Turn]: after one use it is not offered again even with DON!! left', () => {
    const g = game();
    activate(g, g.leader('p1'));
    chooseNone(g);
    expect(don(g, 'p1').active).toBe(3);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('cost (2): with only 1 active DON!! it cannot be activated', () => {
    const g = game({ costArea: { active: 1, rested: 4 } });
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('cost (2): rested DON!! cannot pay it (2 active needed, 1 active + 3 rested)', () => {
    const g = game({ costArea: { active: 1, rested: 3 } });
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('with exactly 2 active DON!! it can be activated', () => {
    const g = game({ costArea: { active: 2, rested: 0 } });
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('with no Characters it still draws 1 (nothing to give [Rush] to)', () => {
    const g = game({ characters: [] });
    activate(g, g.leader('p1'));
    if (kind(g) === 'choose') chooseNone(g);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(kind(g)).toBe('main');
  });

  it('[Rush] lasts only this turn: next turn the Leader’s effect is available again (once per turn is per turn)', () => {
    const g = game();
    activate(g, g.leader('p1'));
    chooseNone(g);
    endTurn(g);
    act(g, { type: 'endTurn' }); // p2 passes
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });
});
