/**
 * OP07-074 Monda (Character, Purple, cost 2, 3000, Counter 1000, types Animal / Foxy Pirates).
 *
 * Card text: "[Activate: Main] You may trash this Character: If your Leader has the [Foxy Pirates] type,
 * add up to 1 DON!! card from your DON!! deck and rest it."
 *
 * Rules: trashing this Character is the cost; the Leader condition is checked after the colon. An
 * added DON!! comes from the DON!! deck and enters rested (E-Q11: as many as possible, up to the
 * limit).
 */
import { describe, expect, it } from 'vitest';
import { takeMost } from '../helpers.ts';
import {
  activate,
  canActivate,
  count,
  donOf,
  myTurn,
  offered,
  PURPLE,
  RED,
  side,
  sortedIds,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(leader: string = G3.foxyLeader, p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(leader, PURPLE, { characters: [C.monda], costArea: { active: 2, rested: 0 }, ...p1 }),
    side(G3.luffy, RED),
  );
}

describe('OP07-074 Monda: [Activate: Main] trash this Character: with a Foxy Pirates Leader, add 1 DON!! rested', () => {
  it('happy path: Monda is trashed, and 1 DON!! from the DON!! deck enters the cost area rested', () => {
    const g = game();
    const before = donOf(g, 'p1');
    activate(g, g.find('p1', 'characters', C.monda));
    takeMost(g);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.monda]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([]);
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck - 1);
    expect(after.rested).toBe(before.rested + 1);
    expect(after.active).toBe(before.active);
  });

  it('Leader condition: without a [Foxy Pirates] Leader Monda is still trashed but no DON!! is added', () => {
    const g = game(G3.luffy);
    const before = donOf(g, 'p1');
    activate(g, g.find('p1', 'characters', C.monda));
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.monda]);
    expect(donOf(g, 'p1')).toEqual(before);
  });

  it('the activation itself is the choice to pay: nothing is asked, and Monda stays if never activated', () => {
    const g = game();
    const m = g.find('p1', 'characters', C.monda);
    expect(canActivate(g, m)).toBe(true);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.monda]);
    expect(offered(g, 'p1')).toBe(false);
  });

  it('no DON!! cost and no rest: usable with 0 DON!! and on the turn it was played', () => {
    const g = game(G3.foxyLeader, {
      characters: [{ card: C.monda, playedThisTurn: true }],
      costArea: { active: 0, rested: 0 },
    });
    expect(canActivate(g, g.find('p1', 'characters', C.monda))).toBe(true);
  });

  it('a rested Monda can still be trashed for the cost', () => {
    const g = game(G3.foxyLeader, { characters: [{ card: C.monda, rested: true }] });
    expect(canActivate(g, g.find('p1', 'characters', C.monda))).toBe(true);
  });

  it('no once-per-turn limit: two Mondas can both be used in one turn (2 DON!! added)', () => {
    const g = game(G3.foxyLeader, { characters: [C.monda, C.monda] });
    const before = donOf(g, 'p1');
    activate(g, g.find('p1', 'characters', C.monda));
    takeMost(g);
    activate(g, g.find('p1', 'characters', C.monda));
    takeMost(g);
    expect(donOf(g, 'p1').rested).toBe(before.rested + 2);
    expect(count(g, 'p1', 'trash')).toBe(2);
  });

  it('with an empty DON!! deck the cost can be paid but no DON!! is added', () => {
    const g = game(G3.foxyLeader, { costArea: { active: 10, rested: 0 } });
    const before = donOf(g, 'p1');
    expect(before.deck).toBe(0);
    activate(g, g.find('p1', 'characters', C.monda));
    expect(donOf(g, 'p1').rested).toBe(0);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.monda]);
  });
});
