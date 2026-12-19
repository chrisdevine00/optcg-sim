/**
 * OP05-102 Gedatsu (Character, Yellow, cost 5, 6000, Counter +1000, types Sky Island / Vassals).
 *
 * Card text (cards/data):
 *   "[On Play] K.O. up to 1 of your opponent's Characters with a cost equal to or less than the
 *    number of your opponent's Life cards."
 *
 * Rules: the limit is the opponent's current Life count (not the player's own); "up to 1" allows 0
 * (CR 8-4-4-1). With 0 Life, only cost-0 Characters qualify.
 */
import { describe, expect, it } from 'vitest';
import { act, fill } from '../helpers.ts';
import { choose, chooseNone, kind, myTurn, reachablePickSets, side } from './kit.ts';
import { cards, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const GED = 'OP05-102';
const OPP = [SC.komille, SC.sai, SC.marco, SC.hajrudin, SC.kingdew];

function play(oppLife: number, p1: Partial<PlayerSpec> = {}, p2Chars: string[] = OPP) {
  const g = myTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [GED],
      costArea: { active: 5, rested: 0 },
      deck: fill(SC.mohji, 5),
      ...p1,
    }),
    side(SC.luffy, SC.sunny, { life: fill(SC.sunny, oppLife), characters: p2Chars }),
  );
  act(g, { type: 'playCard', card: g.find('p1', 'hand', GED) });
  return g;
}
const offeredSet = (g: ReturnType<typeof play>) =>
  sorted([...reachablePickSets(g, 1)].filter((x) => x !== ''));

describe('OP05-102 Gedatsu: [On Play] K.O. an opponent Character with cost <= their Life cards', () => {
  it("3 Life: costs 1, 2 and 3 can be K.O.'d, costs 4 and 5 cannot", () => {
    const g = play(3);
    expect(offeredSet(g)).toEqual(sorted([SC.komille, SC.sai, SC.marco]));
  });

  it("happy path: the chosen Character is K.O.'d and goes to the opponent's trash", () => {
    const g = play(3);
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    expect(cards(g, 'p2', 'trash')).toEqual([SC.marco]);
    expect(cards(g, 'p2', 'characters')).toHaveLength(4);
  });

  it('5 Life: a cost-5 Character qualifies (equal to the Life count), a cost-6 does not', () => {
    const g = play(5, {}, [SC.sai, SC.kingdew, SC.thatch]);
    expect(offeredSet(g)).toEqual(sorted([SC.sai, SC.kingdew]));
  });

  it('1 Life: only the cost-1 Character qualifies', () => {
    const g = play(1);
    expect(offeredSet(g)).toEqual([SC.komille]);
  });

  it("0 Life: no Character with cost 1 or more qualifies, nothing can be K.O.'d", () => {
    const g = play(0);
    expect(kind(g) === 'choose' ? offeredSet(g) : []).toEqual([]);
    expect(cards(g, 'p2', 'characters')).toHaveLength(5);
  });

  it("the opponent's Life count is used, not the player's own (own Life 1, opponent 4)", () => {
    const g = play(4, { life: fill(SC.mohji, 1) });
    expect(offeredSet(g)).toEqual(sorted([SC.komille, SC.sai, SC.marco, SC.hajrudin]));
  });

  it('"up to 1": nothing is K.O.\'d when none is chosen', () => {
    const g = play(3);
    chooseNone(g);
    expect(cards(g, 'p2', 'characters')).toHaveLength(5);
  });

  it("only one Character is K.O.'d even when several qualify", () => {
    const g = play(3);
    choose(g, [g.find('p2', 'characters', SC.sai)]);
    expect(cards(g, 'p2', 'trash')).toHaveLength(1);
    expect(kind(g)).not.toBe('choose');
  });

  it('with no opposing Characters nothing is asked and Gedatsu stays on the field', () => {
    const g = play(3, {}, []);
    expect(cards(g, 'p1', 'characters')).toEqual([GED]);
    expect(cards(g, 'p2', 'trash')).toEqual([]);
  });
});
