/**
 * OP07-068 Hamburg (Character, Purple, cost 5, 6000, Counter 1000, type Foxy Pirates).
 *
 * Card text: "[DON!! x1] [When Attacking] If the number of DON!! cards on your field is equal to or
 * less than the number on your opponent's field, add up to 1 DON!! card from your DON!! deck and
 * rest it."
 *
 * Rules: [DON!! x1] needs at least 1 DON!! given to this card (CR 10-2-?). "DON!! on your field" =
 * cost area (active and rested) plus DON!! given to cards. The added DON!! enters rested.
 */
import { describe, expect, it } from 'vitest';
import { attack, noDefence } from '../helpers.ts';
import { donOf, donOnField, myTurn, PURPLE, RED, side } from './kit.ts';
import { takeMost } from '../helpers.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}, given = 1) {
  return myTurn(
    side(G3.foxyLeader, PURPLE, {
      characters: [{ card: C.hamburg, don: given }],
      costArea: { active: 2, rested: 0 },
      ...p1,
    }),
    side(G3.luffy, RED, { costArea: { active: 3, rested: 0 }, ...p2 }),
  );
}

function swing(g: ReturnType<typeof game>) {
  attack(g, g.find('p1', 'characters', C.hamburg), g.leader('p2'));
  takeMost(g);
}

describe('OP07-068 Hamburg: [DON!! x1][When Attacking] if my DON!! <= opponent’s, add 1 DON!! rested', () => {
  it('happy path (3 on my field vs 3): one DON!! comes from the DON!! deck, rested', () => {
    const g = game();
    const before = donOf(g, 'p1');
    swing(g);
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck - 1);
    expect(after.rested).toBe(before.rested + 1);
    expect(after.active).toBe(before.active);
    expect(donOnField(g, 'p1')).toBe(4);
    noDefence(g);
  });

  it('fewer DON!! than the opponent (3 vs 6): also works', () => {
    const g = game({}, { costArea: { active: 6, rested: 0 } });
    swing(g);
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('more DON!! than the opponent (3 vs 2): nothing is added', () => {
    const g = game({}, { costArea: { active: 2, rested: 0 } });
    const before = donOf(g, 'p1');
    swing(g);
    expect(donOf(g, 'p1')).toEqual(before);
  });

  it('given DON!! count: 2 in the cost area + 1 given = 3 beats an opponent’s 2', () => {
    const g = game({ costArea: { active: 2, rested: 0 } }, { costArea: { active: 2, rested: 0 } });
    const before = donOf(g, 'p1');
    swing(g);
    expect(donOf(g, 'p1').deck).toBe(before.deck);
  });

  it('rested DON!! count too: 0 active + 2 rested + 1 given = 3 vs 3 works', () => {
    const g = game({ costArea: { active: 0, rested: 2 } });
    swing(g);
    expect(donOf(g, 'p1').deck).toBe(
      donOf(game({ costArea: { active: 0, rested: 2 } }), 'p1').deck - 1,
    );
  });

  it('[DON!! x1]: with no DON!! given to Hamburg the effect does not trigger', () => {
    const g = game({ characters: [C.hamburg], costArea: { active: 3, rested: 0 } }, {}, 0);
    const before = donOf(g, 'p1');
    attack(g, g.find('p1', 'characters', C.hamburg), g.leader('p2'));
    expect(donOf(g, 'p1')).toEqual(before);
  });

  it('adds at most 1 DON!! per attack', () => {
    const g = game({}, { costArea: { active: 8, rested: 0 } });
    swing(g);
    expect(donOnField(g, 'p1')).toBe(4);
  });

  it('only on attack: nothing is added when Hamburg does not attack', () => {
    const g = game();
    expect(donOnField(g, 'p1')).toBe(3);
  });
});
