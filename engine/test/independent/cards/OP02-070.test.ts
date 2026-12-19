/**
 * OP02-070 New Kama Land (Blue Stage, cost 1, type Impel Down).
 *
 * Card text: "[Activate:Main] You may rest this Stage: If your Leader is [Emporio.Ivankov], draw 1 card
 * and trash 1 card from your hand. Then, trash up to 3 cards from your hand."
 *
 * Q&A (OP02-070): the Stage can be activated with any Leader; it rests, but nothing happens if the
 * Leader is not [Emporio.Ivankov]. Q&A (OP02-051 / OP02-069): "trash up to 3" may be 0 to 3 cards.
 * Rules: resting the Stage is the cost, so a rested Stage cannot be activated.
 */
import { describe, expect, it } from 'vitest';
import { decision } from '../helpers.ts';
import {
  abilities,
  activate,
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  kind,
  myTurn,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { SC } from './helpers-op02-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

const STAGE = 'OP02-070';

function game(leader: string, hand: string[], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(leader, BLUE, {
      stage: STAGE,
      hand,
      deck: [VAN.kingdew, VAN.hajrudin, ...Array.from({ length: 12 }, () => BLUE)],
      ...p1,
    }),
    side(SC.luffy, RED),
  );
}
const stageOf = (g: ReturnType<typeof game>) => g.find('p1', 'stage', STAGE);

describe('OP02-070 New Kama Land: [Activate:Main] rest this Stage: with Leader [Emporio.Ivankov], draw 1, trash 1, then trash up to 3', () => {
  it('draws 1, then asks for exactly 1 card to trash (not optional)', () => {
    const g = game(SC.ivankovLeader, [VAN.sai, VAN.marco]);
    activate(g, stageOf(g));
    expect(g.card(stageOf(g)).rested).toBe(true);
    expect(count(g, 'p1', 'hand')).toBe(3);
    const d = decision(g)!;
    expect(d.kind).toBe('choose');
    expect([d.min, d.max]).toEqual([1, 1]);
  });

  it('the drawn card is in hand and can be the one trashed', () => {
    const g = game(SC.ivankovLeader, [VAN.sai, VAN.marco]);
    activate(g, stageOf(g));
    expect(choiceCards(g)).toEqual([VAN.kingdew, VAN.marco, VAN.sai].sort());
    choose(g, [g.find('p1', 'hand', VAN.kingdew)]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.kingdew]);
  });

  it('then trash up to 3 more: min 0, max 3, excluding the card already trashed', () => {
    const g = game(SC.ivankovLeader, [VAN.sai, VAN.marco, VAN.thatch]);
    activate(g, stageOf(g));
    choose(g, [g.find('p1', 'hand', VAN.sai)]);
    const d = decision(g)!;
    expect([d.min, d.max]).toEqual([0, 3]);
    expect(choiceCards(g)).toEqual([VAN.kingdew, VAN.marco, VAN.thatch].sort());
  });

  it('trashing 3 more empties a 3 card hand: 4 cards are in the trash in total', () => {
    const g = game(SC.ivankovLeader, [VAN.sai, VAN.marco, VAN.thatch]);
    activate(g, stageOf(g));
    choose(g, [g.find('p1', 'hand', VAN.sai)]);
    choose(g, [
      g.find('p1', 'hand', VAN.marco),
      g.find('p1', 'hand', VAN.thatch),
      g.find('p1', 'hand', VAN.kingdew),
    ]);
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(count(g, 'p1', 'trash')).toBe(4);
  });

  it('Q&A: "up to 3" may be 0 cards', () => {
    const g = game(SC.ivankovLeader, [VAN.sai, VAN.marco]);
    activate(g, stageOf(g));
    choose(g, [g.find('p1', 'hand', VAN.sai)]);
    chooseNone(g);
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(count(g, 'p1', 'trash')).toBe(1);
  });

  it('with an empty hand: draws 1 and trashes it, nothing is left for the "up to 3"', () => {
    const g = game(SC.ivankovLeader, []);
    activate(g, stageOf(g));
    choose(g, [g.find('p1', 'hand', VAN.kingdew)]);
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(kind(g)).toBe('main');
  });

  it('Q&A: with another Leader the Stage still rests but nothing is drawn or trashed', () => {
    const g = game(SC.crocLeader, [VAN.sai, VAN.marco]);
    activate(g, stageOf(g));
    expect(g.card(stageOf(g)).rested).toBe(true);
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(count(g, 'p1', 'deck')).toBe(14);
    expect(count(g, 'p1', 'trash')).toBe(0);
  });

  it('the Leader must be [Emporio.Ivankov]: a Character with that name does not count', () => {
    const g = game(SC.crocLeader, [VAN.sai, VAN.marco], { characters: [SC.ivankov7] });
    activate(g, stageOf(g));
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('a rested Stage cannot be activated', () => {
    const g = game(SC.ivankovLeader, [VAN.sai], { stage: { card: STAGE, rested: true } });
    expect(abilities(g, stageOf(g))).toEqual([]);
  });

  it('after use it is rested and cannot be activated a second time this turn', () => {
    const g = game(SC.ivankovLeader, [VAN.sai]);
    activate(g, stageOf(g));
    choose(g, [g.find('p1', 'hand', VAN.kingdew)]);
    chooseNone(g);
    expect(abilities(g, stageOf(g))).toEqual([]);
  });
});
