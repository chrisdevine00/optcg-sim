/**
 * OP06-022 Yamato (Leader, Green/Yellow, 5000, 4 Life, {Land of Wano}).
 * "[Double Attack] (This card deals 2 damage.)
 *  [Activate: Main] [Once Per Turn] If your opponent has 3 or less Life cards, give up to 2 rested
 *  DON!! cards to 1 of your Characters."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  attack,
  canActivate,
  choose,
  donOf,
  endBattle,
  kind,
  kw,
  LEADER,
  lifeCount,
  NF,
  offered,
  pickOpt,
  pos,
  run,
} from './helpers-op06-ind-g1.ts';

function game(oppLife: number, rested = 3, active = 3) {
  return pos(
    {
      leader: LEADER.yamato,
      characters: [NF.p3000, NF.p4000],
      costArea: { active, rested },
    },
    { life: Array(oppLife).fill(NF.mohji) },
  );
}

/** Give DON!! as the activation asks: a count, then the Character. */
function give(g: ReturnType<typeof game>, count: string, card: string) {
  activate(g, g.leader('p1'));
  if (kind(g) === 'choose') pickOpt(g, count);
  if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', card)]);
}

describe('OP06-022 Yamato', () => {
  it('has [Double Attack]: a Leader attack that connects deals 2 damage', () => {
    const g = pos({ leader: LEADER.yamato }, { life: Array(4).fill(NF.mohji) });
    expect(kw(g, g.leader('p1'))).toContain('Double Attack');
    attack(g, g.leader('p1'), g.leader('p2'));
    endBattle(g);
    expect(lifeCount(g, 'p2')).toBe(2);
  });

  it('opponent at 3 Life: gives 2 rested DON!! to one Character', () => {
    const g = game(3);
    give(g, '2', NF.p3000);
    expect(g.card(at(g, 'p1', 'characters', NF.p3000)).don).toBe(2);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 1, given: 2 });
  });

  it('opponent at 4 Life: the condition fails and no DON!! are given', () => {
    const g = game(4);
    if (canActivate(g, g.leader('p1'))) {
      activate(g, g.leader('p1'));
      run(g);
    }
    expect(donOf(g, 'p1')).toMatchObject({ rested: 3, given: 0 });
  });

  it('opponent at 0 Life: "3 or less" is met', () => {
    const g = game(0);
    give(g, '2', NF.p4000);
    expect(g.card(at(g, 'p1', 'characters', NF.p4000)).don).toBe(2);
  });

  it('"up to 2": 1 DON!! can be given instead of 2', () => {
    const g = game(2);
    give(g, '1', NF.p3000);
    expect(g.card(at(g, 'p1', 'characters', NF.p3000)).don).toBe(1);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 2, given: 1 });
  });

  it('only RESTED DON!! are given: with 1 rested and 5 active, at most 1 goes', () => {
    const g = game(3, 1, 5);
    activate(g, g.leader('p1'));
    run(g, { prefer: [at(g, 'p1', 'characters', NF.p3000)] });
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 0, given: 1 });
  });

  it('with no rested DON!! nothing is given', () => {
    const g = game(3, 0, 6);
    if (canActivate(g, g.leader('p1'))) {
      activate(g, g.leader('p1'));
      run(g, { prefer: [at(g, 'p1', 'characters', NF.p3000)] });
    }
    expect(donOf(g, 'p1')).toMatchObject({ active: 6, given: 0 });
  });

  it('they all go to ONE Character, and only Characters can be chosen (not the Leader)', () => {
    const g = game(3);
    activate(g, g.leader('p1'));
    pickOpt(g, '2');
    expect(offered(g)).toEqual([NF.p3000, NF.p4000].sort());
    choose(g, [at(g, 'p1', 'characters', NF.p4000)]);
    expect(g.card(at(g, 'p1', 'characters', NF.p4000)).don).toBe(2);
    expect(g.card(at(g, 'p1', 'characters', NF.p3000)).don).toBe(0);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it('[Once Per Turn]: not offered a second time', () => {
    const g = game(3, 4, 2);
    give(g, '2', NF.p3000);
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });
});
