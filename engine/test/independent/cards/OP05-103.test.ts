/**
 * OP05-103 Kotori (Character, Yellow, cost 3, 3000, Counter +1000, type Sky Island).
 *
 * Card text (cards/data):
 *   "[On Play] If you have [Hotori], K.O. up to 1 of your opponent's Characters with a cost equal to
 *    or less than the number of your opponent's Life cards."
 *
 * Rules: "If you have [Hotori]" needs a Hotori on the player's field (Character area), rested or not;
 * one in hand does not count. The limit is the opponent's Life count; "up to 1" allows 0.
 */
import { describe, expect, it } from 'vitest';
import { act, fill } from '../helpers.ts';
import { choose, chooseNone, kind, myTurn, reachablePickSets, side } from './kit.ts';
import { cards, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const KOT = 'OP05-103';
const OPP = [SC.komille, SC.sai, SC.marco, SC.hajrudin];

function play(oppLife: number, p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [KOT],
      characters: [SC.hotori],
      costArea: { active: 3, rested: 0 },
      deck: fill(SC.mohji, 5),
      ...p1,
    }),
    side(SC.luffy, SC.sunny, { life: fill(SC.sunny, oppLife), characters: OPP }),
  );
  act(g, { type: 'playCard', card: g.find('p1', 'hand', KOT) });
  return g;
}
const offeredSet = (g: ReturnType<typeof play>) =>
  sorted([...reachablePickSets(g, 1)].filter((x) => x !== ''));

describe("OP05-103 Kotori: [On Play] with [Hotori], K.O. a Character with cost <= the opponent's Life", () => {
  it('with Hotori on the field and 2 Life: costs 1 and 2 are offered', () => {
    const g = play(2);
    expect(offeredSet(g)).toEqual(sorted([SC.komille, SC.sai]));
  });

  it("happy path: the chosen Character is K.O.'d", () => {
    const g = play(3);
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    expect(cards(g, 'p2', 'trash')).toEqual([SC.marco]);
  });

  it('without Hotori nothing happens', () => {
    const g = play(3, { characters: [SC.sai] });
    expect(kind(g)).not.toBe('choose');
    expect(cards(g, 'p2', 'characters')).toHaveLength(4);
  });

  it('a Hotori in hand does not count', () => {
    const g = play(3, { characters: [], hand: [KOT, SC.hotori] });
    expect(kind(g)).not.toBe('choose');
    expect(cards(g, 'p2', 'characters')).toHaveLength(4);
  });

  it('a rested Hotori still counts', () => {
    const g = play(2, { characters: [{ card: SC.hotori, rested: true }] });
    expect(offeredSet(g)).toEqual(sorted([SC.komille, SC.sai]));
  });

  it('a Hotori in the trash does not count', () => {
    const g = play(3, { characters: [], trash: [SC.hotori] });
    expect(kind(g)).not.toBe('choose');
    expect(cards(g, 'p2', 'trash')).toEqual([]);
  });

  it('4 Life: the cost-4 Character qualifies', () => {
    const g = play(4);
    expect(offeredSet(g)).toEqual(sorted(OPP));
  });

  it("0 Life: nothing can be K.O.'d", () => {
    const g = play(0);
    expect(kind(g) === 'choose' ? offeredSet(g) : []).toEqual([]);
    expect(cards(g, 'p2', 'characters')).toHaveLength(4);
  });

  it('"up to 1": none chosen means no K.O.', () => {
    const g = play(3);
    chooseNone(g);
    expect(cards(g, 'p2', 'characters')).toHaveLength(4);
  });
});
