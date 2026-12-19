/**
 * OP05-104 Conis (Character, Yellow, cost 1, 0 power, Counter +2000, type Sky Island).
 *
 * Card text (cards/data):
 *   "[On Play] You may place 1 of your Stages at the bottom of your deck: Draw 1 card and trash 1
 *    card from your hand."
 *
 * Rules: the cost (a Stage of yours to the bottom of the deck) is optional and must be payable; the
 * effect (draw 1, then trash 1 from hand, the player's choice) happens only if it is paid.
 */
import { describe, expect, it } from 'vitest';
import { act, decision, fill } from '../helpers.ts';
import { choose, kind, myTurn, side } from './kit.ts';
import { cards, no, SC, sorted, yes } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const CON = 'OP05-104';
const STAGE = SC.stage;

function play(p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [CON, SC.sai],
      stage: STAGE,
      costArea: { active: 1, rested: 0 },
      deck: [SC.marco, SC.kingdew, ...fill(SC.mohji, 4)],
      ...p1,
    }),
    side(SC.luffy, SC.sunny),
  );
  act(g, { type: 'playCard', card: g.find('p1', 'hand', CON) });
  return g;
}

describe('OP05-104 Conis: [On Play] you may place your Stage at the bottom of the deck: draw 1, trash 1', () => {
  it('the cost is offered as a choice when a Stage is on the field', () => {
    const g = play();
    expect(kind(g)).toBe('optional');
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(true);
  });

  it('happy path: Stage to the bottom of the deck, draw Marco, trash a hand card', () => {
    const g = play();
    yes(g);
    expect(cards(g, 'p1', 'deck').at(-1)).toBe(STAGE);
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    expect(sorted(cards(g, 'p1', 'hand'))).toEqual(sorted([SC.sai, SC.marco]));
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', SC.sai)]);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.marco]);
    expect(cards(g, 'p1', 'trash')).toEqual([SC.sai]);
  });

  it('the card to trash may be the one just drawn', () => {
    const g = play();
    yes(g);
    choose(g, [g.find('p1', 'hand', SC.marco)]);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.sai]);
    expect(cards(g, 'p1', 'trash')).toEqual([SC.marco]);
  });

  it('the Stage goes to the bottom, so the draw comes from the old top of the deck (the Stage is not drawn)', () => {
    const g = play({ deck: [SC.marco] });
    yes(g);
    expect(cards(g, 'p1', 'hand')).toContain(SC.marco);
    expect(cards(g, 'p1', 'hand')).not.toContain(STAGE);
  });

  it('"You may": declining the cost changes nothing (Stage stays, no draw, nothing trashed)', () => {
    const g = play();
    no(g);
    expect(g.zone('p1', 'stage')).toHaveLength(1);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.sai]);
    expect(cards(g, 'p1', 'trash')).toEqual([]);
    expect(decision(g)?.kind).toBe('main');
  });

  it('with no Stage the cost cannot be paid: no draw and no trash', () => {
    const g = play({ stage: undefined });
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      no(g);
    }
    expect(cards(g, 'p1', 'hand')).toEqual([SC.sai]);
    expect(cards(g, 'p1', 'deck')).toHaveLength(6);
  });

  it('only Stages pay the cost: a Character on the field is not placed', () => {
    const g = play({ characters: [SC.holly] });
    yes(g);
    expect(cards(g, 'p1', 'characters')).toContain(SC.holly);
    expect(cards(g, 'p1', 'deck').at(-1)).toBe(STAGE);
  });

  it('the hand ends at the same size: draw 1 and trash 1', () => {
    const g = play({ hand: [CON, SC.sai, SC.hajrudin] });
    yes(g);
    choose(g, [g.find('p1', 'hand', SC.hajrudin)]);
    expect(cards(g, 'p1', 'hand')).toHaveLength(2);
    expect(cards(g, 'p1', 'trash')).toHaveLength(1);
  });

  it('Conis itself stays on the field either way', () => {
    const g = play();
    no(g);
    expect(cards(g, 'p1', 'characters')).toEqual([CON]);
  });
});
