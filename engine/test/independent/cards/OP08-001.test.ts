/**
 * OP08-001 Tony Tony.Chopper (Leader, Green/Red, 5000, 4 Life, types Animal / Straw Hat Crew / Drum Kingdom).
 *
 * Card text (cards/data):
 *   "[Activate:Main] [Once Per Turn] Give up to 3 of your [Animal] or [Drum Kingdom] type Characters
 *    up to 1 rested DON!! card each."
 *
 * Rules: "give DON!!" takes a DON!! from the cost area and attaches it to a Leader or Character
 * (CR 6-5-5); "rested" means it takes rested ones; "up to 1 each" is at most one per target; "up to 3"
 * (CR 8-4-4-1) lets the player stop early. QA-OP08 Q1: one each.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canActivate,
  canFinish,
  choiceCards,
  choose,
  chooseNone,
  donOf,
  kind,
} from './kit.ts';
import { given, myTurn, RED, SC, side } from './helpers-op08-ind-g1.ts';
import { endTurn } from '../helpers.ts';
import type { PlayerSpec } from '@optcg/engine';

const CHOPPER = 'OP08-001';

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(CHOPPER, RED, {
      // Karoo: Animal. Maria: Drum Kingdom. Musshuru: FILM / Drum Kingdom. Marco: neither type.
      characters: [SC.karoo, SC.maria, SC.musshuru, SC.marco],
      costArea: { active: 2, rested: 4 },
      ...p1,
    }),
    side(SC.luffy, RED, { characters: [SC.komachiyo] }),
  );
}

describe('OP08-001 Chopper: [Activate: Main] [Once Per Turn] up to 3 Animal/Drum Kingdom Characters get 1 rested DON!! each', () => {
  it('happy path: three matching Characters each get one DON!! taken from the rested ones', () => {
    const g = game();
    activate(g, g.leader('p1'));
    const a = g.find('p1', 'characters', SC.karoo);
    const b = g.find('p1', 'characters', SC.maria);
    const c = g.find('p1', 'characters', SC.musshuru);
    choose(g, [a, b, c]);
    expect([given(g, a), given(g, b), given(g, c)]).toEqual([1, 1, 1]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 1, given: 3 });
  });

  it('only Animal or Drum Kingdom type Characters are offered: not a Character of another type, not the Leader, not the opponent’s', () => {
    const g = game();
    activate(g, g.leader('p1'));
    expect(choiceCards(g)).toEqual([SC.karoo, SC.maria, SC.musshuru].sort());
    chooseNone(g);
  });

  it('QA-OP08 Q1: "1 each": one Character gets exactly one DON!!, even with more rested DON!! available', () => {
    const g = game();
    activate(g, g.leader('p1'));
    const a = g.find('p1', 'characters', SC.karoo);
    choose(g, [a]);
    expect(given(g, a)).toBe(1);
    expect(donOf(g, 'p1').given).toBe(1);
  });

  it('"up to 3": with four matching Characters, no fourth can be chosen', () => {
    const g = game({ characters: [SC.karoo, SC.maria, SC.musshuru, SC.banana] });
    activate(g, g.leader('p1'));
    const all = [SC.karoo, SC.maria, SC.musshuru, SC.banana].map((c) =>
      g.find('p1', 'characters', c),
    );
    choose(g, all.slice(0, 3));
    expect(donOf(g, 'p1').given).toBe(3);
    expect(given(g, all[3]!)).toBe(0);
    expect(kind(g)).toBe('main');
  });

  it('CR 8-4-4-1: choosing none gives no DON!!', () => {
    const g = game();
    activate(g, g.leader('p1'));
    expect(canFinish(g)).toBe(true);
    chooseNone(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 4, given: 0 });
  });

  it('active DON!! are never the ones given: with 0 rested DON!! nothing can be given', () => {
    const g = game({ costArea: { active: 3, rested: 0 } });
    if (canActivate(g, g.leader('p1'))) {
      activate(g, g.leader('p1'));
      if (kind(g) === 'choose' && choiceCards(g).length)
        choose(g, [g.find('p1', 'characters', SC.karoo)]);
    }
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, given: 0 });
  });

  it('with only 2 rested DON!!, three chosen Characters cannot all get one', () => {
    const g = game({ costArea: { active: 0, rested: 2 } });
    activate(g, g.leader('p1'));
    const all = [SC.karoo, SC.maria, SC.musshuru].map((c) => g.find('p1', 'characters', c));
    try {
      choose(g, all);
    } catch {
      /* the engine may stop offering picks once no DON!! is left */
    }
    expect(donOf(g, 'p1').given).toBe(2);
  });

  it('[Once Per Turn]: after using it, it is not offered again this turn', () => {
    const g = game();
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', SC.karoo)]);
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('[Once Per Turn] resets: it can be used again on the next own turn', () => {
    const g = game();
    activate(g, g.leader('p1'));
    chooseNone(g);
    endTurn(g);
    endTurn(g);
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });
});
