/**
 * OP07-062 Vinsmoke Reiju (Character, Purple, cost 1, 2000, Counter 1000, types The Vinsmoke Family /
 * Kingdom of GERMA).
 *
 * Card text: "[On Play] If the number of DON!! cards on your field is equal to or less than the number
 * on your opponent's field, return up to 1 of your [The Vinsmoke Family] type Characters with a cost
 * of 1 to the owner's hand."
 *
 * Rules: "DON!! cards on your field" counts the cost area (active and rested) and DON!! given to
 * cards (CR 6-5). The condition is checked on resolution; Reiju herself is on the field then and is
 * a cost-1 Vinsmoke Family Character, so she may be chosen.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  PURPLE,
  choiceCards,
  choose,
  chooseNone,
  count,
  myTurn,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(G3.sanjiLeader, PURPLE, {
      hand: [C.reiju],
      costArea: { active: 3, rested: 0 },
      characters: [C.sanji, G3.niji, VAN.mohji],
      ...p1,
    }),
    side(G3.luffy, RED, { costArea: { active: 3, rested: 0 }, ...p2 }),
  );
}

const cast = (g: ReturnType<typeof game>) => play(g, g.find('p1', 'hand', C.reiju));

describe('OP07-062 Vinsmoke Reiju: [On Play] if my DON!! <= opponent’s, return a cost-1 Vinsmoke Family Character', () => {
  it('happy path (equal DON!!, 3 vs 3): Sanji (cost 1, Vinsmoke Family) returns to hand', () => {
    const g = game();
    cast(g);
    choose(g, [g.find('p1', 'characters', C.sanji)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([C.sanji]);
  });

  it('target filter: Reiju herself and Sanji (cost 1, Vinsmoke Family) are offered; Niji (cost 5) and Mohji (not Vinsmoke) are not', () => {
    const g = game();
    cast(g);
    expect(choiceCards(g)).toEqual([C.reiju, C.sanji].sort());
  });

  it('Reiju may return herself', () => {
    const g = game();
    cast(g);
    choose(g, [g.find('p1', 'characters', C.reiju)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([C.reiju]);
  });

  it('fewer DON!! than the opponent (3 vs 5): the effect works', () => {
    const g = game({}, { costArea: { active: 5, rested: 0 } });
    cast(g);
    choose(g, [g.find('p1', 'characters', C.sanji)]);
    expect(count(g, 'p1', 'hand')).toBe(1);
  });

  it('more DON!! than the opponent (3 vs 2): nothing happens', () => {
    const g = game({}, { costArea: { active: 2, rested: 0 } });
    cast(g);
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(count(g, 'p1', 'characters')).toBe(4);
  });

  it('DON!! given to cards counts as on the field: 2 in the cost area + 1 given = 3 vs 2 fails', () => {
    const g = game(
      { costArea: { active: 2, rested: 0 }, characters: [C.sanji, { card: VAN.mohji, don: 1 }] },
      { costArea: { active: 2, rested: 0 } },
    );
    cast(g);
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('rested DON!! count too: 1 active + 2 rested vs 3 active is equal, so it works', () => {
    const g = game({ costArea: { active: 1, rested: 2 } });
    cast(g);
    choose(g, [g.find('p1', 'characters', C.sanji)]);
    expect(count(g, 'p1', 'hand')).toBe(1);
  });

  it('CR 8-4-4-1: "up to 1" lets the player return none', () => {
    const g = game();
    cast(g);
    chooseNone(g);
    expect(count(g, 'p1', 'characters')).toBe(4);
    expect(count(g, 'p1', 'hand')).toBe(0);
  });
});
