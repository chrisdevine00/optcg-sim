/**
 * OP07-017 Dragon Breath (Event, Red, cost 2, type Revolutionary Army).
 *
 * Card text (cards/data):
 *   effectText: "[Main] K.O. up to 1 of your opponent's Characters with 3000 power or less and up to
 *     1 of your opponent's Stages with a cost of 1 or less."
 *   triggerText: "Activate this card's [Main] effect."
 *
 * Official Q&A: Q7 (QA-OP07): the two K.O.s are independent; the effect works with only one of the
 * two kinds of target present.
 * Rules relied on: "up to" (may be none); inclusive limits; RL-25 ([Trigger] activates [Main]).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  game,
  kind,
  LEAD,
  RED,
  SC,
  settleYes,
  side,
  sortedIds,
  theirTurn,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-017';

function setup(oppChars: string[], oppStage?: string) {
  return game(
    { hand: [ME], costArea: { active: 2, rested: 0 } },
    { characters: oppChars, ...(oppStage ? { stage: oppStage } : {}) },
  );
}

function cast(g: ReturnType<typeof setup>) {
  act(g, { type: 'playCard', card: g.find('p1', 'hand', ME) });
}

describe('OP07-017 Dragon Breath: [Main] K.O. a Character ≤3000 power and a Stage with cost ≤1', () => {
  it('happy path: both the 3000-power Character and the cost-1 Stage are K.O.’d', () => {
    const g = setup([SC.c1p3], SC.stage1);
    cast(g);
    choose(g, [g.find('p2', 'characters', SC.c1p3)]);
    choose(g, [g.find('p2', 'stage', SC.stage1)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'stage')).toHaveLength(0);
    expect(sortedIds(g, 'p2', 'trash')).toEqual([SC.c1p3, SC.stage1].sort());
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
  });

  it('the Character limit is inclusive: 3000 is offered, 4000 is not', () => {
    const g = setup([SC.c1p3, SC.c2p4], SC.stage1);
    cast(g);
    expect(choiceCards(g)).toEqual([SC.c1p3]);
  });

  it('the Stage limit is inclusive: a cost-1 Stage is offered, a cost-2 Stage is not', () => {
    const g = setup([SC.c1p3], SC.stage2);
    cast(g);
    choose(g, [g.find('p2', 'characters', SC.c1p3)]);
    // The cost-2 Stage cannot be chosen.
    if (kind(g) === 'choose') expect(choiceCards(g)).toEqual([]);
    expect(g.zone('p2', 'stage')).toHaveLength(1);
  });

  it('Q7: with no Stage on the field the Character is still K.O.’d', () => {
    const g = setup([SC.c1p3]);
    cast(g);
    choose(g, [g.find('p2', 'characters', SC.c1p3)]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(kind(g)).toBe('main');
  });

  it('Q7: with no Character ≤3000 the cost-1 Stage is still K.O.’d', () => {
    const g = setup([SC.c2p4], SC.stage1);
    cast(g);
    if (kind(g) === 'choose' && choiceCards(g).includes(SC.stage1)) {
      choose(g, [g.find('p2', 'stage', SC.stage1)]);
    } else {
      if (kind(g) === 'choose') chooseNone(g);
      if (kind(g) === 'choose') choose(g, [g.find('p2', 'stage', SC.stage1)]);
    }
    expect(g.zone('p2', 'stage')).toHaveLength(0);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('"up to 1": the Character may be left alone while the Stage is K.O.’d', () => {
    const g = setup([SC.c1p3], SC.stage1);
    cast(g);
    chooseNone(g);
    choose(g, [g.find('p2', 'stage', SC.stage1)]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(g.zone('p2', 'stage')).toHaveLength(0);
  });

  it('only 1 Character is K.O.’d when two qualify', () => {
    const g = setup([SC.c1p3, 'OP07-013'], SC.stage1);
    cast(g);
    choose(g, [g.find('p2', 'characters', 'OP07-013')]);
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'stage', SC.stage1)]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([SC.c1p3]);
  });

  it('only the opponent’s cards: my own cost-1 Stage and 3000 Character are never offered', () => {
    const g = game(
      { hand: [ME], costArea: { active: 2, rested: 0 }, characters: [SC.c1p3], stage: SC.stage1 },
      { characters: [SC.c1p3], stage: SC.stage1 },
    );
    cast(g);
    const first = g.find('p2', 'characters', SC.c1p3);
    expect(g.legal().some((a) => a.type === 'pick' && a.choice === first)).toBe(true);
    choose(g, [first]);
    choose(g, [g.find('p2', 'stage', SC.stage1)]);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(g.zone('p1', 'stage')).toHaveLength(1);
  });
});

describe('OP07-017 Dragon Breath: [Trigger]', () => {
  it('RL-25: from Life it K.O.s the Character and the Stage with no DON!! paid', () => {
    const g = theirTurn(
      side(LEAD.shanks, RED, { life: [ME, ...fill(RED, 3)] }),
      side(LEAD.luffy, RED, { characters: [SC.c1p3], stage: SC.stage1 }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', SC.c1p3)]);
    choose(g, [g.find('p2', 'stage', SC.stage1)]);
    settleYes(g, 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'stage')).toHaveLength(0);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
  });
});
