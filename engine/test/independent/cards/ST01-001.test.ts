/**
 * ST01-001 Monkey.D.Luffy (Red Leader, 5000, 5 Life, {Straw Hat Crew}/{Supernovas}).
 * "[Activate: Main] [Once Per Turn] Give this Leader or 1 of your Characters up to 1 rested DON!! card."
 * Official Q&A: a DON!! card already given to a Character is not a "rested DON!! card"; the
 * orientation of a DON!! card given to a Character does not matter.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  atMain,
  canActivate,
  choose,
  chooseNone,
  choices,
  don,
  endTurn,
  givenTo,
  kind,
  pos,
  SH,
  VN,
} from './helpers-st0109-ind-g1.ts';

const L1 = 'ST01-001';

const board = (rested = 5, extra: Record<string, unknown> = {}) =>
  pos(
    { leader: L1, characters: [SH.robin], costArea: { active: 10 - rested, rested }, ...extra },
    { characters: [VN.c3] },
  );

describe('ST01-001 Monkey.D.Luffy', () => {
  it('gives 1 rested DON!! to this Leader: given +1, rested -1, +1000 power on my turn', () => {
    const g = board();
    activate(g, g.leader('p1'));
    expect(kind(g)).toBe('choose');
    choose(g, [g.leader('p1')]);
    expect(givenTo(g, g.leader('p1'))).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 4, given: 1 });
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('gives the rested DON!! to one of my Characters instead', () => {
    const g = board();
    const robin = at(g, 'p1', 'characters', SH.robin);
    activate(g, g.leader('p1'));
    choose(g, [robin]);
    expect(givenTo(g, robin)).toBe(1);
    expect(givenTo(g, g.leader('p1'))).toBe(0);
    expect(don(g, 'p1')).toMatchObject({ rested: 4, given: 1 });
    expect(g.power(robin)).toBe(6000);
  });

  it('"up to 1": only one DON!! moves even with many rested DON!!', () => {
    const g = board(8);
    activate(g, g.leader('p1'));
    choose(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 7, given: 1 });
  });

  it("offers only my Leader and my own Characters as targets, never the opponent's", () => {
    const g = board();
    activate(g, g.leader('p1'));
    const offered = choices(g).sort();
    expect(offered).toEqual([g.leader('p1'), at(g, 'p1', 'characters', SH.robin)].sort());
  });

  it('"up to": may choose nothing and no DON!! moves', () => {
    const g = board();
    activate(g, g.leader('p1'));
    chooseNone(g);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 5, given: 0 });
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('[Once Per Turn]: cannot be activated a second time in the same turn', () => {
    const g = board();
    activate(g, g.leader('p1'));
    choose(g, [g.leader('p1')]);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('[Once Per Turn] resets the next turn it is my turn', () => {
    const g = board();
    activate(g, g.leader('p1'));
    choose(g, [g.leader('p1')]);
    endTurn(g);
    endTurn(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('with no rested DON!! (all active) nothing is given', () => {
    const g = board(0);
    activate(g, g.leader('p1'));
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ active: 10, rested: 0, given: 0 });
  });

  it('Q&A: a DON!! card already given to a Character is not a rested DON!! card', () => {
    const g = pos(
      {
        leader: L1,
        characters: [{ card: SH.robin, don: 1 }],
        costArea: { active: 9, rested: 0 },
      },
      {},
    );
    const robin = at(g, 'p1', 'characters', SH.robin);
    activate(g, g.leader('p1'));
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    expect(givenTo(g, robin)).toBe(1);
    expect(givenTo(g, g.leader('p1'))).toBe(0);
    expect(don(g, 'p1')).toMatchObject({ active: 9, given: 1 });
  });

  it('Q&A: a given DON!! card gives +1000 whatever its orientation (power check on a Character)', () => {
    const g = board(1);
    const robin = at(g, 'p1', 'characters', SH.robin);
    expect(g.power(robin)).toBe(5000);
    activate(g, g.leader('p1'));
    choose(g, [robin]);
    expect(g.power(robin)).toBe(6000);
  });
});
