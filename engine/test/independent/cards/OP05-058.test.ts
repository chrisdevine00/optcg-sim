/**
 * OP05-058 It's a Waste of Human Life!! (Event, Blue, cost 8, Navy).
 *
 * Card text: "[Main] Place all Characters with a cost of 3 or less at the bottom of the owner's deck.
 * Then, you and your opponent trash cards from your hands until you each have 5 cards in your hands.
 * [Trigger] Place all Characters with a cost of 2 or less at the bottom of the owner's deck."
 * Official Q&A (QA-OP05): turn player trashes first, then the opponent; turn player puts their
 * Characters at the bottom first.
 */
import { describe, expect, it } from 'vitest';
import { attack, noDefence, passBlock } from '../helpers.ts';
import {
  act,
  decision,
  deckIds,
  fillN,
  handIds,
  LD,
  mine,
  pickN,
  playCard,
  SC,
  settleOrder,
  theirs,
  trashIds,
  charIds,
} from './helpers-op05-ind-g3.ts';
import { PURPLE } from './kit.ts';

const ME = 'OP05-058';
const cast = (p1: object = {}, p2: object = {}) =>
  mine({ hand: [ME], costArea: { active: 8, rested: 0 }, ...p1 }, p2, LD.blue);

describe("OP05-058 It's a Waste of Human Life!!", () => {
  it('[Main]: Characters cost 3 or less of both players go to the bottom of their owner deck; cost 4+ stay', () => {
    const g = cast({ characters: [SC.c3, SC.c4] }, { characters: [SC.c2, SC.c5] });
    playCard(g, ME);
    settleOrder(g);
    expect(charIds(g, 'p1')).toEqual([SC.c4]);
    expect(charIds(g, 'p2')).toEqual([SC.c5]);
    expect(deckIds(g, 'p1').at(-1)).toBe(SC.c3);
    expect(deckIds(g, 'p2').at(-1)).toBe(SC.c2);
    expect(g.zone('p1', 'deck')).toHaveLength(16);
  });

  it('boundary: cost 3 goes, cost 4 stays (own side, several Characters)', () => {
    const g = cast({ characters: [SC.g1, SC.c2, SC.c3, SC.c4] });
    playCard(g, ME);
    settleOrder(g);
    expect(charIds(g)).toEqual([SC.c4]);
    expect(g.zone('p1', 'deck')).toHaveLength(18);
  });

  it('Q&A: no Characters on the field is fine; the hand step still runs', () => {
    const g = cast({ hand: [ME, ...fillN(PURPLE, 7)] });
    playCard(g, ME);
    expect(decision(g)).toMatchObject({ kind: 'choose', player: 'p1' });
    pickN(g, 2);
    expect(g.zone('p1', 'hand')).toHaveLength(5);
  });

  it('hands go down to 5: I trash 2 of 7, the opponent trashes 3 of 8', () => {
    const g = cast({ hand: [ME, ...fillN(PURPLE, 7)] }, { hand: fillN(SC.c2, 8) });
    playCard(g, ME);
    pickN(g, 2);
    expect(decision(g)).toMatchObject({ kind: 'choose', player: 'p2' });
    pickN(g, 3);
    expect(g.zone('p1', 'hand')).toHaveLength(5);
    expect(g.zone('p2', 'hand')).toHaveLength(5);
    expect(trashIds(g, 'p1').filter((c) => c === PURPLE)).toHaveLength(2);
    expect(trashIds(g, 'p2')).toHaveLength(3);
  });

  it('Q&A: the turn player trashes first, then the opponent', () => {
    const g = cast({ hand: [ME, ...fillN(PURPLE, 6)] }, { hand: fillN(SC.c2, 6) });
    playCard(g, ME);
    expect(decision(g)?.player).toBe('p1');
    pickN(g, 1);
    expect(decision(g)?.player).toBe('p2');
  });

  it('a hand with 5 or fewer cards trashes nothing', () => {
    const g = cast({ hand: [ME, ...fillN(PURPLE, 4)] }, { hand: fillN(SC.c2, 3) });
    playCard(g, ME);
    expect(g.zone('p1', 'hand')).toHaveLength(4);
    expect(g.zone('p2', 'hand')).toHaveLength(3);
    expect(decision(g)?.kind).toBe('main');
  });

  it('the opponent hand is trashed down to exactly 5 even when mine is already 5', () => {
    const g = cast({ hand: [ME, ...fillN(PURPLE, 5)] }, { hand: fillN(SC.c2, 7) });
    playCard(g, ME);
    expect(decision(g)).toMatchObject({ kind: 'choose', player: 'p2' });
    pickN(g, 2);
    expect(g.zone('p2', 'hand')).toHaveLength(5);
    expect(g.zone('p1', 'hand')).toHaveLength(5);
  });

  it('[Trigger]: only Characters with cost 2 or less go to the bottom; hands are not trimmed', () => {
    const g = theirs(
      { life: [ME, ...fillN(PURPLE, 3)], hand: fillN(PURPLE, 7), characters: [SC.c2, SC.c3] },
      { characters: [SC.g1, SC.c3], hand: fillN(SC.c2, 8) },
      LD.blue,
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    settleOrder(g);
    expect(charIds(g, 'p1')).toEqual([SC.c3]);
    expect(charIds(g, 'p2')).toEqual([SC.c3]);
    expect(deckIds(g, 'p1').at(-1)).toBe(SC.c2);
    expect(deckIds(g, 'p2').at(-1)).toBe(SC.g1);
    expect(g.zone('p1', 'hand')).toHaveLength(7);
    expect(g.zone('p2', 'hand')).toHaveLength(8);
  });

  it('[Trigger] declined: the card goes to hand and nothing is placed', () => {
    const g = theirs(
      { life: [ME, ...fillN(PURPLE, 3)], characters: [SC.c2] },
      { characters: [SC.g1] },
      LD.blue,
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(charIds(g, 'p1')).toEqual([SC.c2]);
    expect(charIds(g, 'p2')).toEqual([SC.g1]);
    expect(handIds(g)).toContain(ME);
  });
});
void noDefence;
