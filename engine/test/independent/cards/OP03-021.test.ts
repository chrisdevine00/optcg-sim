/**
 * OP03-021 Kuro (Leader, Green, 5000, 5 Life, {East Blue}/{Black Cat Pirates}).
 * "[Activate:Main] (3) You may rest 2 of your {East Blue} type Characters: Set this Leader as
 * active, and rest up to 1 of your opponent's Characters with a cost of 5 or less."
 * Scenery: OP03-023 Alvida, OP03-035 Momoo, OP03-046 Genzo ({East Blue} vanilla); P-015 Sunny-Kun
 * (no {East Blue}); OP02-006 Kingdew (cost 5), OP02-007 Thatch (cost 6) for the opponent.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  activate,
  canActivate,
  canAttackAny,
  choose,
  chooseNone,
  choices,
  don,
  kind,
  myTurn,
  payWith,
  rested,
  SC,
  side,
} from './helpers-op03-ind-g1.ts';

const KURO = 'OP03-021';
const ALVIDA = 'OP03-023';
const MOMOO = 'OP03-035';
const GENZO = 'OP03-046';
const KINGDEW = 'OP02-006'; // cost 5
const THATCH = 'OP02-007'; // cost 6

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side({ card: KURO, rested: true } as never, SC.c1, {
      characters: [ALVIDA, MOMOO, SC.c1],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.mohji, { characters: [KINGDEW, THATCH, SC.c1], ...p2 }),
  );
}

/** Run the activation: pay the two {East Blue} Characters, then pick the target (or none). */
function run(g: ReturnType<typeof game>, rest: string[], target: string | null) {
  activate(g, g.leader('p1'));
  payWith(
    g,
    rest.map((c) => g.find('p1', 'characters', c)),
  );
  if (kind(g) === 'choose') {
    if (target) choose(g, [g.find('p2', 'characters', target)]);
    else chooseNone(g);
  }
}

describe('OP03-021 Kuro: rest 2 {East Blue} Characters and 3 DON!!: set Leader active, rest an opposing cost-5-or-less Character', () => {
  it('happy path: the rested Leader becomes active and can attack again', () => {
    const g = game();
    expect(canAttackAny(g, g.leader('p1'))).toBe(false); // rested
    run(g, [ALVIDA, MOMOO], KINGDEW);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(canAttackAny(g, g.leader('p1'))).toBe(true);
  });

  it('pays (3): all 3 active DON!! are rested', () => {
    const g = game();
    run(g, [ALVIDA, MOMOO], KINGDEW);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
  });

  it('rests exactly the two {East Blue} Characters paid as a cost', () => {
    const g = game();
    run(g, [ALVIDA, MOMOO], KINGDEW);
    expect(g.card(g.find('p1', 'characters', ALVIDA)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', MOMOO)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', SC.c1)).rested).toBe(false);
  });

  it('rests the chosen opposing Character with cost 5 (inclusive)', () => {
    const g = game();
    run(g, [ALVIDA, MOMOO], KINGDEW);
    expect(g.card(g.find('p2', 'characters', KINGDEW)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', THATCH)).rested).toBe(false);
  });

  it('a cost-6 opposing Character is not offered as a target', () => {
    const g = game();
    activate(g, g.leader('p1'));
    payWith(g, [g.find('p1', 'characters', ALVIDA), g.find('p1', 'characters', MOMOO)]);
    const offered = choices(g).map((i) => g.card(i).card);
    expect(offered).toContain(KINGDEW);
    expect(offered).toContain(SC.c1);
    expect(offered).not.toContain(THATCH);
    chooseNone(g);
  });

  it('"up to 1": with no target chosen the Leader is still set active and the cost is paid', () => {
    const g = game();
    run(g, [ALVIDA, MOMOO], null);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', KINGDEW)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', ALVIDA)).rested).toBe(true);
  });

  it('a Character without the {East Blue} type cannot be rested for the cost', () => {
    const g = game({ characters: [ALVIDA, SC.c1, SC.c1] }); // only one {East Blue}
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('already rested {East Blue} Characters cannot pay the "rest 2" cost', () => {
    const g = game({ characters: [rested(ALVIDA), rested(MOMOO), GENZO] });
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('(3): with only 2 active DON!! it cannot be activated', () => {
    const g = game({ costArea: { active: 2, rested: 3 } });
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('there is no once-per-turn limit: with 6 DON!! and four {East Blue} Characters it can be used twice', () => {
    const g = game({
      characters: [ALVIDA, MOMOO, GENZO, 'OP03-052'],
      costArea: { active: 6, rested: 0 },
    });
    run(g, [ALVIDA, MOMOO], null);
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });
});
