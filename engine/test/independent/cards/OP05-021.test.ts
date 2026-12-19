/**
 * OP05-021 Revolutionary Army HQ (Stage, Red, cost 1, Revolutionary Army).
 *
 * Card text: "[Activate:Main] You may trash 1 card from your hand and rest this Stage: Look at 3 cards
 * from the top of your deck; reveal up to 1 [Revolutionary Army] type card and add it to your hand.
 * Then, place the rest at the bottom of your deck in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  canActivate,
  choose,
  chooseNone,
  choices,
  kind,
  payWith,
  VAN,
} from './kit.ts';
import { mg, orderAll, SC, sorted } from './helpers-op05-ind-g1.ts';

const HQ = 'OP05-021';

function game(deck: string[], hand: string[] = [VAN.marco], stageRested = false) {
  return mg(SC.dragon, {
    stage: stageRested ? { card: HQ, rested: true } : HQ,
    hand,
    deck,
  });
}
const hq = (g: ReturnType<typeof game>) => g.find('p1', 'stage', HQ);

function run(g: ReturnType<typeof game>, discard: string = VAN.marco) {
  activate(g, hq(g));
  payWith(g, [g.find('p1', 'hand', discard)]);
}

describe('OP05-021 Revolutionary Army HQ: [Activate:Main] trash 1 card and rest this Stage: look at 3, add up to 1 RA card', () => {
  it('trashes the chosen hand card and rests the Stage', () => {
    const g = game([SC.hack, VAN.sai, VAN.sunny, VAN.thatch]);
    run(g);
    chooseNone(g);
    orderAll(g);
    expect(sorted(g, 'p1', 'trash')).toEqual([VAN.marco]);
    expect(g.card(hq(g)).rested).toBe(true);
  });

  it('adds an RA card from the top 3 to my hand (hand: trash 1, add 1)', () => {
    const g = game([VAN.sai, SC.hack, VAN.sunny, VAN.thatch]);
    run(g);
    choose(g, [g.zone('p1', 'deck').find((c) => c.card === SC.hack)!.instance]);
    orderAll(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([SC.hack]);
  });

  it('only RA cards among the top 3 are offered', () => {
    const g = game([VAN.sai, SC.hack, SC.koala4, VAN.thatch]);
    run(g);
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([SC.hack, SC.koala4].sort());
  });

  it('only the top 3 are looked at: an RA card in 4th place is not offered', () => {
    const g = game([VAN.sai, VAN.sunny, VAN.thatch, SC.hack]);
    run(g);
    expect(kind(g)).toBe('choose');
    expect(choices(g)).toEqual([]);
  });

  it('the 3 looked-at cards that are not taken go to the bottom; the 4th card is now on top', () => {
    const g = game([VAN.sai, SC.hack, VAN.sunny, VAN.thatch]);
    run(g);
    choose(g, [g.zone('p1', 'deck').find((c) => c.card === SC.hack)!.instance]);
    orderAll(g);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck[0]).toBe(VAN.thatch);
    expect(deck.slice(-2).sort()).toEqual([VAN.sai, VAN.sunny].sort());
  });

  it('"up to 1": adding nothing puts all 3 at the bottom', () => {
    const g = game([SC.hack, VAN.sai, VAN.sunny, VAN.thatch]);
    run(g);
    chooseNone(g);
    orderAll(g);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck[0]).toBe(VAN.thatch);
    expect(deck.slice(-3).sort()).toEqual([SC.hack, VAN.sai, VAN.sunny].sort());
  });

  it('a rested Stage cannot be activated again (the rest is part of the cost)', () => {
    const g = game([SC.hack], [VAN.marco], true);
    expect(canActivate(g, hq(g))).toBe(false);
  });

  it('the cost needs a card in hand to trash: with an empty hand the effect is not usable', () => {
    const g = game([SC.hack, VAN.sai, VAN.sunny], []);
    if (abilities(g, hq(g)).length > 0) {
      activate(g, hq(g));
    }
    expect(g.card(hq(g)).rested).toBe(false);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('the cost pick lets me choose which hand card to trash', () => {
    const g = game([SC.hack, VAN.sai, VAN.sunny], [VAN.marco, VAN.thatch]);
    run(g, VAN.thatch);
    chooseNone(g);
    orderAll(g);
    expect(sorted(g, 'p1', 'trash')).toEqual([VAN.thatch]);
    expect(sorted(g, 'p1', 'hand')).toEqual([VAN.marco]);
  });
});
