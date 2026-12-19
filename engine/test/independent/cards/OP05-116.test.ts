/**
 * OP05-116 Hino Bird Zap (Event, Yellow, cost 2, type Sky Island).
 *
 * Card text (cards/data):
 *   "[Main] K.O. up to 1 of your opponent's Characters with a cost equal to or less than the number
 *    of your opponent's Life cards."
 *   "[Trigger] Activate this card's [Main] effect."
 *
 * Rules: the limit is the opponent's current Life count; "up to 1" allows 0 (CR 8-4-4-1). The Event
 * costs 2 DON!! from hand and is trashed after resolving. [Trigger] activates the [Main] effect for
 * free; its "your opponent" is then the attacking player and the Life count is the attacker's.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, canAttack, fill, isLegal, passBlock } from '../helpers.ts';
import { choose, chooseNone, kind, myTurn, reachablePickSets, side, theirTurn } from './kit.ts';
import { cards, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const HINO = 'OP05-116';
const OPP = [SC.komille, SC.sai, SC.marco, SC.hajrudin, SC.kingdew];

function cast(oppLife: number, p1: Partial<PlayerSpec> = {}, p2Chars: string[] = OPP) {
  const g = myTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [HINO],
      costArea: { active: 2, rested: 0 },
      deck: fill(SC.mohji, 5),
      ...p1,
    }),
    side(SC.luffy, SC.sunny, { life: fill(SC.sunny, oppLife), characters: p2Chars }),
  );
  act(g, { type: 'playCard', card: g.find('p1', 'hand', HINO) });
  return g;
}
const offeredSet = (g: ReturnType<typeof cast>) =>
  sorted([...reachablePickSets(g, 1)].filter((x) => x !== ''));

describe("OP05-116 Hino Bird Zap: [Main] K.O. a Character with cost <= the opponent's Life; [Trigger] activate [Main]", () => {
  it('3 Life: costs 1, 2 and 3 are offered; costs 4 and 5 are not', () => {
    const g = cast(3);
    expect(offeredSet(g)).toEqual(sorted([SC.komille, SC.sai, SC.marco]));
  });

  it("happy path: the chosen Character is K.O.'d and the Event goes to the trash", () => {
    const g = cast(3);
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    expect(cards(g, 'p2', 'trash')).toEqual([SC.marco]);
    expect(cards(g, 'p1', 'trash')).toEqual([HINO]);
  });

  it('5 Life: a cost-5 Character qualifies (equal)', () => {
    const g = cast(5);
    expect(offeredSet(g)).toEqual(sorted(OPP));
  });

  it('1 Life: only the cost-1 Character qualifies', () => {
    const g = cast(1);
    expect(offeredSet(g)).toEqual([SC.komille]);
  });

  it("0 Life: nothing can be K.O.'d", () => {
    const g = cast(0);
    expect(kind(g) === 'choose' ? offeredSet(g) : []).toEqual([]);
    expect(cards(g, 'p2', 'characters')).toHaveLength(5);
  });

  it('"up to 1": choosing none K.O.s nothing', () => {
    const g = cast(3);
    chooseNone(g);
    expect(cards(g, 'p2', 'characters')).toHaveLength(5);
  });

  it("the opponent's Life count is used, not mine (my Life 1, theirs 4)", () => {
    const g = cast(4, { life: fill(SC.mohji, 1) });
    expect(offeredSet(g)).toEqual(sorted([SC.komille, SC.sai, SC.marco, SC.hajrudin]));
  });

  it('it costs 2 DON!!: not playable with 1 active DON!!', () => {
    const g = myTurn(
      side(SC.crocodile, SC.mohji, {
        hand: [HINO],
        costArea: { active: 1, rested: 0 },
        deck: fill(SC.mohji, 5),
      }),
      side(SC.luffy, SC.sunny, { characters: OPP }),
    );
    expect(isLegal(g, { type: 'playCard', card: g.find('p1', 'hand', HINO) })).toBe(false);
  });

  it("[Trigger]: activating it runs the [Main] effect against the attacker's Characters (cost <= attacker's Life)", () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, { life: [HINO, ...fill(SC.mohji, 3)], deck: fill(SC.mohji, 5) }),
      side(SC.luffy, SC.sunny, { life: fill(SC.sunny, 2), characters: [SC.sai, SC.marco] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sorted(sets)).toEqual([SC.sai]);
    choose(g, [g.find('p2', 'characters', SC.sai)]);
    expect(cards(g, 'p2', 'trash')).toEqual([SC.sai]);
    expect(cards(g, 'p1', 'trash')).toEqual([HINO]);
    expect(canAttack(g, g.leader('p2'), g.leader('p1'))).toBe(false);
  });
});
