/**
 * OP05-055 X.Drake (Character, Blue, cost 5, 6000, Counter +1000, Animal Kingdom Pirates / Drake
 * Pirates / Navy).
 *
 * Card text: "[Blocker] ... [On Play] Look at 5 cards from the top of your deck and place them at
 * the top or bottom of the deck in any order."
 *
 * Scenery names: OP02-006 Kingdew, OP01-010 Komachiyo, OP01-012 Sai, OP01-023 Marco, OP01-018
 * Hajrudin (the top 5), OP02-007 Thatch (6th card).
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  blockers,
  deckOf,
  handOf,
  kind,
  LD,
  mine,
  optionChoices,
  orderNames,
  pickOpt,
  playCard,
  settleOrder,
  side,
  theirTurn,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-055';
const TOP = [V.c1, V.c2, V.c3, V.c4, V.c5];
const NAMES = ['Komachiyo', 'Sai', 'Marco', 'Hajrudin', 'Kingdew'];

function game(): TestGame {
  const g = mine(LD.kid, { hand: [ME], deck: [...TOP, V.c6, ...Array(9).fill(V.filler)] });
  playCard(g, ME);
  return g;
}

describe('OP05-055 X.Drake: [Blocker]', () => {
  it('Drake can block', () => {
    const g = theirTurn(
      side(LD.kid, V.filler, { characters: [ME] }),
      side(LD.luffy, V.red, { characters: [V.c3] }),
    );
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });
});

describe('OP05-055 X.Drake: [On Play] look at 5, place them at the top or bottom in any order', () => {
  it('the choice is top or bottom for the 5 cards', () => {
    const g = game();
    expect(kind(g)).toBe('choose');
    expect(optionChoices(g).sort()).toEqual(['bottom', 'top']);
  });

  it('all 5 at the bottom: the 6th card becomes the top of the deck; the order picked is kept', () => {
    const g = game();
    pickOpt(g, 'bottom');
    orderNames(g, NAMES);
    expect(deckOf(g)).toHaveLength(15);
    expect(deckOf(g)[0]).toBe(V.c6);
    expect(deckOf(g).slice(-5)).toEqual(TOP);
  });

  it('all 5 on top: the top 5 are the same cards in the order I chose (here reversed)', () => {
    const g = game();
    pickOpt(g, 'top');
    orderNames(g, [...NAMES].reverse());
    expect(deckOf(g).slice(0, 5)).toEqual([...TOP].reverse());
    expect(deckOf(g)[5]).toBe(V.c6);
  });

  it('nothing is drawn or added to the hand', () => {
    const g = game();
    pickOpt(g, 'top');
    settleOrder(g, 'p1');
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)).toHaveLength(15);
  });

  it('"top" keeps the same 5 cards on top (a permutation of the looked-at cards)', () => {
    const g = game();
    pickOpt(g, 'top');
    settleOrder(g, 'p1');
    expect(deckOf(g).slice(0, 5).sort()).toEqual([...TOP].sort());
  });

  it('only 5 cards are looked at: the 6th card is not in the ordering', () => {
    const g = game();
    pickOpt(g, 'bottom');
    const names = g.legal().filter((a) => a.type === 'order').length;
    expect(names).toBe(5);
  });

  it('the whole deck stays a permutation of what it was', () => {
    const g = game();
    pickOpt(g, 'bottom');
    settleOrder(g, 'p1');
    expect([...deckOf(g)].sort()).toEqual([...TOP, V.c6, ...Array(9).fill(V.filler)].sort());
  });

  it('after the order is chosen play returns to the Main Phase', () => {
    const g = game();
    pickOpt(g, 'top');
    settleOrder(g, 'p1');
    expect(kind(g)).toBe('main');
  });
});
