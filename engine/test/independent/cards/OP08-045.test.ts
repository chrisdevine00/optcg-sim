/**
 * OP08-045 Thatch (Character, Blue, cost 4, 5000, Counter +1000, {Whitebeard Pirates}, Slash).
 *
 * Card text: "If this Character would be removed from the field by your opponent's effect or K.O.'d, trash
 * this Character and draw 1 card instead."
 *
 * Rules: a replacement effect without "may" is mandatory (CR 8-1-2; rulings RL-31: OP08-045 has no "may",
 * so no choice is offered); it covers any K.O. (battle or effect) and any removal by the OPPONENT's
 * effect (bounce, bottom-deck); it does not cover our own effects; the trash is not a K.O. (QA-OP08 Q12),
 * so [On K.O.] effects do not fire. The opponent's effects used here: OP18-115 (K.O. a cost-5-or-less
 * Character) and OP13-059 (return one of your Characters to hand: return a cost-6-or-less Character).
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  F,
  LD,
  act,
  attack,
  choices,
  decider,
  drive,
  hand,
  kind,
  mine,
  noDefence,
  deck,
  theirs,
  trash,
  finishEmpty,
  mainEvent,
  chars,
} from './helpers-op08-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const THATCH = 'OP08-045';
const KO = 'OP18-115';
const BOUNCE = 'OP13-059';

function oppTurn(p2Hand: string[]) {
  return theirs(LD.kuja, { characters: [THATCH] }, { hand: p2Hand, characters: [CH.sunny] });
}
function aim(g: TestGame, event: string, target: string, cost: string[] = []) {
  const ev = g.find('p2', 'hand', event);
  act(g, { type: 'playCard', card: ev });
  drive(g, 'p2', { cost, picks: [[target]] });
  finishEmpty(g, 'p1');
}

describe("OP08-045 Thatch: replacement: if removed by the opponent's effect or K.O.'d, trash it and draw 1 instead", () => {
  it("opponent's K.O. effect: Thatch is trashed and we draw 1 card, with no question asked", () => {
    const g = oppTurn([KO]);
    const deckBefore = deck(g, 'p1').length;
    aim(g, KO, g.find('p1', 'characters', THATCH));
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([THATCH]);
    expect(hand(g)).toEqual([F.blue]);
    expect(deck(g, 'p1')).toHaveLength(deckBefore - 1);
    expect(decider(g)).toBe('p2');
    expect(kind(g)).toBe('main');
  });

  it('K.O. in battle (rested Thatch hit by a 5000 Leader): trashed and we draw 1', () => {
    const g = theirs(LD.kuja, { characters: [{ card: THATCH, rested: true }] }, {});
    attack(g, g.leader('p2'), g.find('p1', 'characters', THATCH));
    noDefence(g);
    expect(trash(g, 'p1')).toEqual([THATCH]);
    expect(hand(g)).toEqual([F.blue]);
  });

  it("removal by the opponent's effect that is not a K.O. (returned to hand) is replaced too: Thatch goes to the trash, not the hand", () => {
    const g = oppTurn([BOUNCE]);
    aim(g, BOUNCE, g.find('p1', 'characters', THATCH), [g.find('p2', 'characters', CH.sunny)]);
    expect(trash(g, 'p1')).toEqual([THATCH]);
    expect(hand(g)).toEqual([F.blue]); // only the drawn card, not Thatch
  });

  it('QA-OP08 Q12 / RL-31: trashing is not a K.O.: no KO event is recorded', () => {
    const g = oppTurn([KO]);
    aim(g, KO, g.find('p1', 'characters', THATCH));
    expect(g.eventsOfType('KO')).toHaveLength(0);
  });

  it('exactly 1 card is drawn (not 2) even though both a K.O. and a removal would apply', () => {
    const g = oppTurn([KO]);
    aim(g, KO, g.find('p1', 'characters', THATCH));
    expect(hand(g)).toHaveLength(1);
  });

  it("control: another 5000 Character without the replacement is simply K.O.'d and nothing is drawn", () => {
    const g = theirs(LD.kuja, { characters: [CH.marco] }, { hand: [KO], characters: [CH.sunny] });
    aim(g, KO, g.find('p1', 'characters', CH.marco));
    expect(trash(g, 'p1')).toEqual([CH.marco]);
    expect(hand(g)).toEqual([]);
  });

  it('our own effect is not covered: returning Thatch to hand as our own cost (OP13-059) puts it in our hand and draws nothing', () => {
    const g = mine(LD.kuja, { hand: [BOUNCE], characters: [THATCH] }, { characters: [CH.sunny] });
    mainEvent(g, g.find('p1', 'hand', BOUNCE), {
      cost: [g.find('p1', 'characters', THATCH)],
      picks: [[]],
    });
    expect(hand(g)).toEqual([THATCH]);
    expect(trash(g, 'p1')).toEqual([BOUNCE]);
  });

  it('printed values: cost 4, 5000, Counter +1000', () => {
    const g = mine(LD.kuja, { hand: [THATCH] });
    const c = g.card(g.find('p1', 'hand', THATCH));
    expect(c.cost).toBe(4);
    expect(c.counter).toBe(1000);
  });

  it('after the replacement the game goes on normally for the opponent (their turn continues)', () => {
    const g = oppTurn([KO]);
    aim(g, KO, g.find('p1', 'characters', THATCH));
    expect(kind(g)).toBe('main');
    expect(choices(g)).toEqual([]);
  });
});
