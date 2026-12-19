/**
 * OP04-004 Karoo (Character, Red, cost 1, 2000, {Animal}/{Alabasta}).
 * "[Activate:Main] You may rest this Character: Give up to 1 rested DON!! card to each of your
 * [Alabasta] type Characters."
 * Q&A (QA-OP04): with fewer rested DON!! than {Alabasta} Characters, I pick as many Characters as
 * I have rested DON!! and give each 1 (Yes); a DON!! already given to another Character cannot be
 * moved with this (No).
 * Scenery: ST01-009 Vivi and ST37-004 Chopper are vanilla {Alabasta}; OP01-023 Marco is not.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  activate,
  canActivate,
  choices,
  act,
  decision,
  don,
  kind,
  myTurn,
  pickOpt,
  placed,
  rested,
  SC,
  side,
} from './helpers-op04-ind-g1.ts';
import type { TestGame } from '../../fixtures/index.ts';

const KAROO = 'OP04-004';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.luffy, SC.c1, {
      characters: [KAROO, SC.alaC2, SC.alaC4, SC.c3],
      costArea: { active: 2, rested: 3 },
      ...p1,
    }),
    side(SC.croc, SC.mohji, p2),
  );
}

/**
 * Drive the effect: when asked to pick Characters, pick `want` (card ids) if offered; when asked
 * "how many ... to X", say 1 if X's card name is in `give`, else 0. Stops at Main.
 */
function run(g: TestGame, give: string[], pickIds: string[] = give) {
  for (let i = 0; i < 20 && kind(g) !== 'main'; i++) {
    const d = decision(g)!;
    if (d.kind === 'choose' && d.options?.length) {
      const target = /to (.+) \(up to/.exec(d.prompt ?? '')?.[1] ?? '';
      const name = nameOf[target] ?? target;
      pickOpt(g, give.includes(name) ? '1' : '0');
    } else if (d.kind === 'choose') {
      const offered = choices(g).filter((c) => pickIds.includes(g.card(c).card));
      if (offered[0]) act(g, { type: 'pick', choice: offered[0] });
      else act(g, { type: 'done' });
    } else break;
  }
}
const nameOf: Record<string, string> = {
  Karoo: KAROO,
  'Nefeltari Vivi': SC.alaC2,
  'Tony Tony.Chopper': SC.alaC4,
  Marco: SC.c3,
};
const given = (g: TestGame, card: string) => g.card(g.find('p1', 'characters', card)).don;

describe('OP04-004 Karoo: rest this, give up to 1 rested DON!! to each of your {Alabasta} Characters', () => {
  it('happy path: with 3 rested DON!! each of the 3 {Alabasta} Characters (including Karoo) gets 1', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', KAROO));
    run(g, [KAROO, SC.alaC2, SC.alaC4]);
    expect([given(g, KAROO), given(g, SC.alaC2), given(g, SC.alaC4)]).toEqual([1, 1, 1]);
    expect(don(g, 'p1')).toMatchObject({ rested: 0, given: 3, active: 2 });
    expect(g.card(g.find('p1', 'characters', KAROO)).rested).toBe(true);
  });

  it('a non-{Alabasta} Character gets nothing', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', KAROO));
    run(g, [KAROO, SC.alaC2, SC.alaC4, SC.c3]);
    expect(given(g, SC.c3)).toBe(0);
  });

  it('"up to 1 ... to each": a Character gets at most 1 even with spare rested DON!!', () => {
    const g = game({ characters: [KAROO, SC.alaC2], costArea: { active: 0, rested: 5 } });
    activate(g, g.find('p1', 'characters', KAROO));
    run(g, [KAROO, SC.alaC2]);
    expect([given(g, KAROO), given(g, SC.alaC2)]).toEqual([1, 1]);
    expect(don(g, 'p1')).toMatchObject({ rested: 3, given: 2 });
  });

  it('only rested DON!! are given: active DON!! stay in the cost area', () => {
    const g = game({ costArea: { active: 4, rested: 1 } });
    activate(g, g.find('p1', 'characters', KAROO));
    run(g, [SC.alaC4]);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 0, given: 1 });
  });

  it('Q&A: with 1 rested DON!! only 1 of the 3 {Alabasta} Characters gets it, my choice', () => {
    const g = game({ costArea: { active: 2, rested: 1 } });
    activate(g, g.find('p1', 'characters', KAROO));
    run(g, [SC.alaC4]);
    expect([given(g, KAROO), given(g, SC.alaC2), given(g, SC.alaC4)]).toEqual([0, 0, 1]);
    expect(don(g, 'p1').given).toBe(1);
  });

  it('Q&A: a DON!! already given to a Character is not taken from it', () => {
    const g = game({
      characters: [KAROO, placed(SC.alaC2, { don: 1 })],
      costArea: { active: 2, rested: 0 },
    });
    activate(g, g.find('p1', 'characters', KAROO));
    run(g, [KAROO, SC.alaC2]);
    expect(given(g, SC.alaC2)).toBe(1);
    expect(given(g, KAROO)).toBe(0);
    expect(don(g, 'p1')).toMatchObject({ active: 2, given: 1 });
  });

  it('the opponent’s {Alabasta} Characters are not affected', () => {
    const g = game({}, { characters: [SC.alaC2] });
    activate(g, g.find('p1', 'characters', KAROO));
    run(g, [KAROO, SC.alaC2, SC.alaC4]);
    expect(g.card(g.find('p2', 'characters', SC.alaC2)).don).toBe(0);
  });

  it('cost: a rested Karoo cannot be activated', () => {
    const g = game({ characters: [rested(KAROO), SC.alaC2] });
    expect(canActivate(g, g.find('p1', 'characters', KAROO))).toBe(false);
  });

  it('no rested DON!!: either not offered or it gives nothing (Karoo’s cost is the only effect)', () => {
    const g = game({ costArea: { active: 5, rested: 0 } });
    if (canActivate(g, g.find('p1', 'characters', KAROO))) {
      activate(g, g.find('p1', 'characters', KAROO));
      run(g, [KAROO, SC.alaC2, SC.alaC4]);
    }
    expect(don(g, 'p1')).toMatchObject({ active: 5, given: 0 });
  });
});
