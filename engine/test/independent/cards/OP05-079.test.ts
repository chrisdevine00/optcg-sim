/**
 * OP05-079 Viola (Character, Black, cost 2, 3000, Counter +1000, Dressrosa).
 *
 * Card text: "[On Play] Your opponent places 3 cards from their trash at the bottom of their deck in
 * any order."
 * Official Q&A: the player who did NOT activate the effect (the opponent) chooses which cards.
 */
import { describe, expect, it } from 'vitest';
import {
  deckIds,
  decision,
  LD,
  mine,
  pickN,
  playCard,
  SC,
  settleOrder,
  trashIds,
} from './helpers-op05-ind-g3.ts';

const ME = 'OP05-079';
const OPP_TRASH = [SC.c2, SC.c3, SC.c4, SC.c5, SC.c6];
const cast = (oppTrash: string[] = OPP_TRASH, p1: object = {}) =>
  mine(
    { hand: [ME], costArea: { active: 2, rested: 0 }, ...p1 },
    { trash: oppTrash },
    LD.black,
    'OP02-097',
  );

describe('OP05-079 Viola', () => {
  it('Q&A: the opponent chooses the 3 cards, then they go to the bottom of their deck', () => {
    const g = cast();
    playCard(g, ME);
    expect(decision(g)).toMatchObject({ kind: 'choose', player: 'p2' });
    pickN(g, 3);
    settleOrder(g);
    expect(trashIds(g, 'p2')).toHaveLength(2);
    expect(g.zone('p2', 'deck')).toHaveLength(18);
    expect(deckIds(g, 'p2').slice(-3).sort()).toHaveLength(3);
  });

  it('the cards placed come from the trash (they leave it) and nothing else moves', () => {
    const g = cast();
    playCard(g, ME);
    pickN(g, 3);
    settleOrder(g);
    const placed = deckIds(g, 'p2').slice(-3);
    for (const c of placed) expect(OPP_TRASH).toContain(c);
    expect(trashIds(g, 'p2').length + placed.length).toBe(5);
  });

  it('the opponent decides which: the picked instances are the ones at the bottom', () => {
    const g = cast();
    playCard(g, ME);
    const picked = pickN(g, 3).map((i) => g.card(i).card);
    settleOrder(g);
    expect(deckIds(g, 'p2').slice(-3).sort()).toEqual([...picked].sort());
  });

  it('2 cards in the trash: both are placed', () => {
    const g = cast([SC.c2, SC.c3]);
    playCard(g, ME);
    if (decision(g)?.kind === 'choose') pickN(g, 2);
    settleOrder(g);
    expect(trashIds(g, 'p2')).toEqual([]);
    expect(g.zone('p2', 'deck')).toHaveLength(17);
  });

  it('empty trash: nothing happens and the play completes', () => {
    const g = cast([]);
    playCard(g, ME);
    expect(decision(g)?.kind).toBe('main');
    expect(g.zone('p2', 'deck')).toHaveLength(15);
  });

  it('exactly 3 cards: all 3 go to the bottom', () => {
    const g = cast([SC.c2, SC.c3, SC.c4]);
    playCard(g, ME);
    if (decision(g)?.kind === 'choose') pickN(g, 3);
    settleOrder(g);
    expect(trashIds(g, 'p2')).toEqual([]);
    expect(deckIds(g, 'p2').slice(-3).sort()).toEqual([SC.c2, SC.c3, SC.c4].sort());
  });

  it('my own trash and deck are untouched', () => {
    const g = cast(OPP_TRASH, { trash: [SC.c7] });
    playCard(g, ME);
    pickN(g, 3);
    settleOrder(g);
    expect(trashIds(g, 'p1')).toEqual([SC.c7]);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
  });

  it('the placed cards are not drawn next: the old top of the deck stays on top', () => {
    const g = mine(
      { hand: [ME], costArea: { active: 2, rested: 0 } },
      { trash: OPP_TRASH, deck: [SC.g1, ...Array(14).fill(SC.c2)] },
      LD.black,
      'OP02-097',
    );
    playCard(g, ME);
    pickN(g, 3);
    settleOrder(g);
    expect(deckIds(g, 'p2')[0]).toBe(SC.g1);
  });
});
