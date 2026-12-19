/**
 * OP05-093 Rob Lucci (Character, Black, cost 4, 6000, no Counter, type CP0).
 *
 * Card text (cards/data):
 *   "[On Play] You may place 3 cards from your trash at the bottom of your deck in any order: K.O.
 *    up to 1 of your opponent's Characters with a cost of 2 or less and up to 1 of your opponent's
 *    Characters with a cost of 1 or less."
 *
 * Rules: the cost (3 trash cards) is optional ("You may") and all-or-nothing; the two K.O.s are two
 * separate "up to 1" picks (each may be skipped, CR 8-4-4-1); one Character cannot be both targets.
 */
import { describe, expect, it } from 'vitest';
import { act, fill } from '../helpers.ts';
import { choose, chooseNone, kind, myTurn, reachablePickSets, side } from './kit.ts';
import { cards, no, SC, sorted, yes } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const LUC = 'OP05-093';

function play(
  p1: Partial<PlayerSpec> = {},
  p2Chars: string[] = [SC.doberman, SC.komille, SC.marco],
) {
  const g = myTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [LUC],
      trash: [SC.sai, SC.marco, SC.hajrudin, SC.kingdew],
      costArea: { active: 4, rested: 0 },
      deck: [SC.thatch, ...fill(SC.mohji, 4)],
      ...p1,
    }),
    side(SC.luffy, SC.sunny, { characters: p2Chars }),
  );
  act(g, { type: 'playCard', card: g.find('p1', 'hand', LUC) });
  for (let i = 0; i < 4; i++) {
    const p = g
      .legal()
      .find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
    if (!p) break;
    g.act(p);
  }
  return g;
}

/** Say yes to the optional cost, pick 3 trash cards, and answer the order. */
function pay(g: ReturnType<typeof play>, placed: string[]) {
  if (kind(g) === 'optional') yes(g);
  if (kind(g) === 'choose')
    choose(
      g,
      placed.map((c) => g.find('p1', 'trash', c)),
    );
  while (kind(g) === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
}

describe('OP05-093 Rob Lucci: [On Play] you may place 3 trash cards at the bottom: K.O. cost 2 or less and cost 1 or less', () => {
  it("happy path: the cost-2 and the cost-1 Characters are both K.O.'d, the cost-3 one stays", () => {
    const g = play();
    pay(g, [SC.sai, SC.marco, SC.hajrudin]);
    choose(g, [g.find('p2', 'characters', SC.doberman)]);
    choose(g, [g.find('p2', 'characters', SC.komille)]);
    expect(cards(g, 'p2', 'characters')).toEqual([SC.marco]);
    expect(sorted(cards(g, 'p2', 'trash'))).toEqual(sorted([SC.doberman, SC.komille]));
  });

  it('the cost: 3 trash cards go to the bottom of the deck, the rest stay in the trash', () => {
    const g = play();
    pay(g, [SC.sai, SC.marco, SC.hajrudin]);
    expect(cards(g, 'p1', 'trash')).toEqual([SC.kingdew]);
    const deck = cards(g, 'p1', 'deck');
    expect(deck[0]).toBe(SC.thatch);
    expect(sorted(deck.slice(-3))).toEqual(sorted([SC.sai, SC.marco, SC.hajrudin]));
    expect(deck).toHaveLength(8);
  });

  it('the cost-2 pick offers cost 2 or less only (a cost-3 Character is never offered)', () => {
    const g = play({}, [SC.doberman, SC.komille, SC.marco, SC.kingdew]);
    pay(g, [SC.sai, SC.marco, SC.hajrudin]);
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sorted(sets)).toEqual(sorted([SC.doberman, SC.komille]));
  });

  it('the cost-1 pick offers cost 1 or less only (a cost-2 Character is not offered)', () => {
    const g = play({}, [SC.doberman, SC.komille]);
    pay(g, [SC.sai, SC.marco, SC.hajrudin]);
    chooseNone(g); // skip the cost-2 K.O.
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sets).toEqual([SC.komille]);
  });

  it('"up to 1" each: both K.O.s can be skipped', () => {
    const g = play();
    pay(g, [SC.sai, SC.marco, SC.hajrudin]);
    chooseNone(g);
    chooseNone(g);
    expect(cards(g, 'p2', 'characters')).toHaveLength(3);
  });

  it("one Character cannot take both K.O.s: a lone cost-1 Character is K.O.'d once, nothing else dies", () => {
    const g = play({}, [SC.komille, SC.marco]);
    pay(g, [SC.sai, SC.marco, SC.hajrudin]);
    choose(g, [g.find('p2', 'characters', SC.komille)]);
    expect(cards(g, 'p2', 'characters')).toEqual([SC.marco]);
    expect(kind(g)).not.toBe('choose');
  });

  it('"You may": declining the cost does nothing (trash and the opponent\'s board unchanged)', () => {
    const g = play();
    if (kind(g) === 'optional') no(g);
    expect(cards(g, 'p1', 'trash')).toHaveLength(4);
    expect(cards(g, 'p2', 'characters')).toHaveLength(3);
  });

  it("with fewer than 3 cards in the trash the cost cannot be paid and nothing is K.O.'d", () => {
    const g = play({ trash: [SC.sai, SC.marco] });
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      no(g);
    }
    expect(cards(g, 'p2', 'characters')).toHaveLength(3);
    expect(cards(g, 'p1', 'trash')).toHaveLength(2);
  });

  it('"in any order": the three cards can be ordered (an order decision is asked)', () => {
    const g = play();
    yes(g);
    choose(g, [
      g.find('p1', 'trash', SC.sai),
      g.find('p1', 'trash', SC.marco),
      g.find('p1', 'trash', SC.hajrudin),
    ]);
    expect(kind(g)).toBe('order');
  });
});
