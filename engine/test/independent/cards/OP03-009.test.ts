/**
 * OP03-009 Haruta (Character, Red, cost 2, 3000, Counter +1000, {Whitebeard Pirates}).
 * "[Activate:Main] [Once Per Turn] Give up to 1 rested DON!! card to your Leader or 1 of your
 * Characters."
 * A DON!! given to a card adds +1000 power on its owner's turn (CR 6-5-5-2).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  activate,
  canActivate,
  choose,
  chooseNone,
  choices,
  don,
  kind,
  myTurn,
  SC,
  side,
} from './helpers-op03-ind-g1.ts';

const HARUTA = 'OP03-009';

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.luffy, SC.c1, {
      characters: [HARUTA, SC.c3],
      costArea: { active: 1, rested: 2 },
      ...p1,
    }),
    side(SC.croc, SC.mohji, { characters: [SC.c1] }),
  );
}

describe('OP03-009 Haruta: [Activate: Main] [Once Per Turn] give up to 1 rested DON!! to my Leader or a Character', () => {
  it('happy path: a rested DON!! is given to my Leader (+1000)', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', HARUTA));
    choose(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 1, given: 1 });
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('it can be given to one of my Characters instead', () => {
    const g = game();
    const marco = g.find('p1', 'characters', SC.c3);
    activate(g, g.find('p1', 'characters', HARUTA));
    choose(g, [marco]);
    expect(g.power(marco)).toBe(6000);
    expect(don(g, 'p1').given).toBe(1);
  });

  it('it can be given to Haruta herself', () => {
    const g = game();
    const h = g.find('p1', 'characters', HARUTA);
    activate(g, h);
    choose(g, [h]);
    expect(g.power(h)).toBe(4000);
  });

  it('only my own Leader and Characters are offered', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', HARUTA));
    const ids = choices(g);
    expect(ids).toContain(g.leader('p1'));
    expect(ids).toContain(g.find('p1', 'characters', SC.c3));
    expect(ids).not.toContain(g.leader('p2'));
    expect(ids).not.toContain(g.find('p2', 'characters', SC.c1));
    chooseNone(g);
  });

  it('only a rested DON!! is moved: the active DON!! stays active', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', HARUTA));
    choose(g, [g.leader('p1')]);
    expect(don(g, 'p1').active).toBe(1);
  });

  it('"up to 1": choosing no target gives nothing, rested DON!! stays', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', HARUTA));
    chooseNone(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 2, given: 0 });
  });

  it('[Once Per Turn]: it cannot be activated again this turn', () => {
    const g = game();
    const h = g.find('p1', 'characters', HARUTA);
    activate(g, h);
    choose(g, [g.leader('p1')]);
    expect(canActivate(g, h)).toBe(false);
  });

  it('only one DON!! is given even with several rested', () => {
    const g = game({ costArea: { active: 0, rested: 4 } });
    activate(g, g.find('p1', 'characters', HARUTA));
    choose(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ rested: 3, given: 1 });
    expect(kind(g)).toBe('main');
  });

  it('with no rested DON!! it gives nothing (the cost-free effect finds no DON!!)', () => {
    const g = game({ costArea: { active: 3, rested: 0 } });
    const h = g.find('p1', 'characters', HARUTA);
    if (canActivate(g, h)) {
      activate(g, h);
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0, given: 0 });
  });
});
