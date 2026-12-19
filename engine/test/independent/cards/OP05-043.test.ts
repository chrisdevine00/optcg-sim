/**
 * OP05-043 Ulti (Character, Blue, cost 4, 5000, Counter +1000, Animal Kingdom Pirates).
 *
 * Card text: "[On Play] If your Leader is multicolored, look at 3 cards from the top of your deck and
 * add up to 1 card to your hand. Then, place the rest at the top or bottom of the deck in any order."
 *
 * Leaders: OP05-041 Sakazuki (Blue/Black) and EB04-001 Jewelry Bonney (Red/Yellow) are
 * multicoloured; ST02-001 Kid (Green) and ST01-001 Luffy (Red) are not.
 */
import { describe, expect, it } from 'vitest';
import {
  chooseCards,
  chooseNone,
  choiceCards,
  deckOf,
  handOf,
  kind,
  LD,
  mine,
  playCard,
  pickOpt,
  settleOrder,
  settleYes,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-043';
const TOP = [V.c1, V.c2, V.c3];

function game(leader: string): TestGame {
  return mine(leader, { hand: [ME], deck: [...TOP, V.c4, V.c5, ...Array(10).fill(V.filler)] });
}

describe('OP05-043 Ulti: [On Play] with a multicoloured Leader, look at 3, add up to 1 card', () => {
  it('happy path (Blue/Black Leader): the top 3 are offered; the pick goes to hand; 14 cards stay in the deck', () => {
    const g = game('OP05-041');
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([...TOP].sort());
    chooseCards(g, [V.c2]);
    settleYes(g, 'p1');
    expect(handOf(g)).toEqual([V.c2]);
    expect(deckOf(g)).toHaveLength(14);
  });

  it('any card may be added (it is not restricted by type or cost)', () => {
    const g = game('EB04-001');
    playCard(g, ME);
    expect(choiceCards(g)).toHaveLength(3);
  });

  it('"up to 1": adding nothing keeps all 3 looked-at cards in the deck', () => {
    const g = game('OP05-041');
    playCard(g, ME);
    chooseNone(g);
    settleYes(g, 'p1');
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)).toHaveLength(15);
    expect([...deckOf(g)].sort()).toEqual([...TOP, V.c4, V.c5, ...Array(10).fill(V.filler)].sort());
  });

  it('only the top 3 are looked at: the 4th card is never offered', () => {
    const g = game('OP05-041');
    playCard(g, ME);
    expect(choiceCards(g)).not.toContain(V.c4);
    expect(choiceCards(g)).not.toContain(V.c5);
  });

  it('the rest are placed at the top or the bottom (a mode choice follows the pick)', () => {
    const g = game('OP05-041');
    playCard(g, ME);
    chooseCards(g, [V.c1]);
    // The next decision places the 2 remaining cards; any answer keeps the deck a permutation.
    settleYes(g, 'p1');
    expect(kind(g)).toBe('main');
    expect([...deckOf(g)].sort()).toEqual(
      [V.c2, V.c3, V.c4, V.c5, ...Array(10).fill(V.filler)].sort(),
    );
  });

  it('the rest may all go to the bottom of the deck', () => {
    const g = game('OP05-041');
    playCard(g, ME);
    chooseCards(g, [V.c1]);
    pickOpt(g, 'bottom');
    settleOrder(g, 'p1');
    expect(deckOf(g)).toHaveLength(14);
    expect(deckOf(g).slice(-2).sort()).toEqual([V.c2, V.c3].sort());
    expect(deckOf(g)[0]).toBe(V.c4);
  });

  it('the rest may all go back on top of the deck', () => {
    const g = game('OP05-041');
    playCard(g, ME);
    chooseCards(g, [V.c1]);
    pickOpt(g, 'top');
    settleOrder(g, 'p1');
    expect(deckOf(g).slice(0, 2).sort()).toEqual([V.c2, V.c3].sort());
    expect(deckOf(g)[2]).toBe(V.c4);
  });

  it('with a single-colour Leader (Green) nothing is looked at and the deck and hand are unchanged', () => {
    const g = game(LD.kid);
    playCard(g, ME);
    expect(kind(g)).toBe('main');
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)[0]).toBe(V.c1);
    expect(deckOf(g)).toHaveLength(15);
  });

  it('with a single-colour Red Leader nothing is looked at either', () => {
    const g = game(LD.luffy);
    playCard(g, ME);
    expect(kind(g)).toBe('main');
    expect(deckOf(g)[0]).toBe(V.c1);
  });

  it('Ulti herself is on the field after playing', () => {
    const g = game('OP05-041');
    playCard(g, ME);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });
});
