/**
 * OP05-089 Saint Mjosgard (Character, Black, cost 5, 1000, Counter +1000, type Celestial Dragons).
 *
 * Card text (cards/data):
 *   "[Activate:Main] (1) (You may rest the specified number of DON!! cards in your cost area.) You
 *    may rest this Character and 1 of your Characters: Add up to 1 black Character card with a cost
 *    of 1 from your trash to your hand."
 *
 * Rules: needs 1 active DON!!, itself active and one more active Character to rest; "up to 1"
 * allows 0 (CR 8-4-4-1); only black Character cards with cost exactly 1.
 */
import { describe, expect, it } from 'vitest';
import { fill } from '../helpers.ts';
import {
  abilities,
  activate,
  canActivate,
  choose,
  chooseIfAsked,
  chooseNone,
  kind,
  myTurn,
  reachablePickSets,
  side,
} from './kit.ts';
import { cards, don, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const MJO = 'OP05-089';

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.crocodile, SC.mohji, {
      characters: [MJO, SC.sai],
      trash: [SC.komille, SC.doberman, SC.nero],
      costArea: { active: 1, rested: 0 },
      deck: fill(SC.mohji, 5),
      ...p1,
    }),
    side(SC.luffy, SC.sunny),
  );
}

function use(g: ReturnType<typeof game>, other: string = SC.sai) {
  activate(g, g.find('p1', 'characters', MJO));
  // With exactly one candidate the engine may pick for the player (no decision).
  chooseIfAsked(g, [g.find('p1', 'characters', other)]);
}

describe('OP05-089 Saint Mjosgard: [Activate:Main] (1), rest this and 1 Character: add a black cost-1 Character from the trash', () => {
  it('happy path: DON!! rested, both Characters rested, the cost-1 card is in hand', () => {
    const g = game();
    use(g);
    choose(g, [g.find('p1', 'trash', SC.komille)]);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.komille]);
    expect(g.card(g.find('p1', 'characters', MJO)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', SC.sai)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 1 });
  });

  it('only black Characters with cost exactly 1 are offered (not cost 2 or 3, not non-black, not Events)', () => {
    const g = game({
      trash: [SC.komille, SC.doberman, SC.nero, SC.komachiyo, SC.mohji, 'OP03-095', SC.homing],
    });
    use(g);
    const sets = [...reachablePickSets(g)].filter((x) => x !== '');
    expect(sorted(sets)).toEqual(sorted([SC.komille, SC.homing]));
  });

  it('"up to 1": adding nothing is allowed, the costs stay paid', () => {
    const g = game();
    use(g);
    chooseNone(g);
    expect(cards(g, 'p1', 'hand')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', MJO)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', SC.sai)).rested).toBe(true);
  });

  it('the other Character to rest can be any of the other active Characters', () => {
    const g = game({ characters: [MJO, SC.sai, SC.marco] });
    activate(g, g.find('p1', 'characters', MJO));
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'characters', SC.marco)]);
    expect(g.card(g.find('p1', 'characters', SC.marco)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', SC.sai)).rested).toBe(false);
  });

  it('no activation without an active DON!!', () => {
    const g = game({ costArea: { active: 0, rested: 1 } });
    expect(canActivate(g, g.find('p1', 'characters', MJO))).toBe(false);
  });

  it('no activation when the only other Character is already rested', () => {
    const g = game({ characters: [MJO, { card: SC.sai, rested: true }] });
    expect(canActivate(g, g.find('p1', 'characters', MJO))).toBe(false);
  });

  it('no activation while Mjosgard itself is rested', () => {
    const g = game({ characters: [{ card: MJO, rested: true }, SC.sai] });
    expect(canActivate(g, g.find('p1', 'characters', MJO))).toBe(false);
  });

  it('with no cost-1 black Character in the trash the effect finds nothing (costs are still paid)', () => {
    const g = game({ trash: [SC.doberman, SC.nero] });
    use(g);
    expect(cards(g, 'p1', 'hand')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', SC.sai)).rested).toBe(true);
  });

  it('once Mjosgard is rested it cannot be activated again this turn', () => {
    const g = game({ costArea: { active: 2, rested: 0 }, trash: [SC.komille, SC.homing] });
    use(g);
    choose(g, [g.find('p1', 'trash', SC.komille)]);
    expect(abilities(g, g.find('p1', 'characters', MJO))).toEqual([]);
  });
});
