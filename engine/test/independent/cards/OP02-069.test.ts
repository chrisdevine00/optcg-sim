/**
 * OP02-069 DEATH WINK (Blue Event, cost 3, types Revolutionary Army / Impel Down).
 *
 * Card text: "[Counter] Up to 1 of your Leader or Character cards gains +6000 power during this battle.
 * Then, draw cards so that you have 2 cards in your hand. [Trigger] Return up to 1 Character with a
 * cost of 7 or less to the owner's hand."
 *
 * Q&A (OP02-069): with 3 or more cards in hand you need not trash; "trash up to N" style wording is
 * not here, the draw simply does nothing. The [Trigger] can return your own Character.
 * Rules: the Event itself has left the hand when the draw resolves.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  BLUE,
  canCounterWith,
  choiceCards,
  choose,
  chooseIfAsked,
  chooseNone,
  count,
  kind,
  RED,
  side,
  sortedIds,
  theirTurn,
  useCounter,
  VAN,
} from './kit.ts';
import { SC, takeHit } from './helpers-op02-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const E = 'OP02-069';

function counterGame(hand: string[], p1: Partial<PlayerSpec> = {}) {
  return theirTurn(
    side(SC.crocLeader, BLUE, {
      hand,
      costArea: { active: 3, rested: 0 },
      deck: [VAN.kingdew, VAN.hajrudin, ...Array.from({ length: 12 }, () => BLUE)],
      ...p1,
    }),
    side(SC.luffy, RED, { characters: [VAN.thatch] }),
  );
}
const startAttack = (g: TestGame, target?: string) => {
  attack(g, g.find('p2', 'characters', VAN.thatch), target ?? g.leader('p1'));
  passBlock(g);
};

describe('OP02-069 DEATH WINK: [Counter] +6000 power, then draw up to 2 cards in hand', () => {
  it('+6000 on the Leader this battle: an 8000 attacker no longer hurts the 5000 Leader', () => {
    const g = counterGame([E, VAN.sai]);
    startAttack(g);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(11000);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('the +6000 ends with the battle', () => {
    const g = counterGame([E, VAN.sai]);
    startAttack(g);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('can boost a Character: a rested 5000 Character attacked by 8000 survives at 11000', () => {
    const g = counterGame([E], { characters: [{ card: VAN.marco, rested: true }] });
    const marco = g.find('p1', 'characters', VAN.marco);
    startAttack(g, marco);
    useCounter(g, g.find('p1', 'hand', E), marco);
    chooseIfAsked(g, [marco]);
    expect(g.power(marco)).toBe(11000);
    act(g, { type: 'endCounter' });
    expect(sortedIds(g, 'p1', 'characters')).toEqual([VAN.marco]);
  });

  it('draws up to 2 cards in hand: 1 card left after using it, so draws 1', () => {
    const g = counterGame([E, VAN.sai]);
    startAttack(g);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.kingdew, VAN.sai].sort());
    expect(count(g, 'p1', 'deck')).toBe(13);
  });

  it('draws 2 when the hand is empty after using it', () => {
    const g = counterGame([E]);
    startAttack(g);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.hajrudin, VAN.kingdew].sort());
  });

  it('Q&A: with 3 or more cards left in hand nothing is drawn and nothing is trashed', () => {
    const g = counterGame([E, VAN.sai, VAN.marco, VAN.thatch]);
    startAttack(g);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(count(g, 'p1', 'hand')).toBe(3);
    expect(count(g, 'p1', 'deck')).toBe(14);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([E]);
  });

  it('exactly 2 cards left in hand: draws nothing', () => {
    const g = counterGame([E, VAN.sai, VAN.marco]);
    startAttack(g);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('costs 3 DON!!: it cannot be used with 2 active DON!!', () => {
    const g = counterGame([E], { costArea: { active: 2, rested: 1 } });
    startAttack(g);
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, g.find('p1', 'hand', E))).toBe(false);
  });
});

describe('OP02-069 DEATH WINK: [Trigger] return up to 1 Character, cost 7 or less, to the owner’s hand', () => {
  function triggerGame() {
    return theirTurn(
      side(SC.crocLeader, BLUE, { life: [E, BLUE, BLUE, BLUE], characters: [VAN.sai] }),
      side(SC.luffy, RED, { characters: [VAN.littleOars, VAN.shiki8] }),
    );
  }

  it('offers cost 7 or less Characters of both sides, not the cost 8 one', () => {
    const g = triggerGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, true);
    expect(choiceCards(g)).toEqual([VAN.littleOars, VAN.sai].sort());
  });

  it('returns the opposing cost 7 Character (the boundary) to its owner’s hand', () => {
    const g = triggerGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, true);
    choose(g, [g.find('p2', 'characters', VAN.littleOars)]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.littleOars]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.shiki8]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([E]);
  });

  it('Q&A: the [Trigger] can return your own Character', () => {
    const g = triggerGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, true);
    choose(g, [g.find('p1', 'characters', VAN.sai)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.sai]);
  });

  it('"up to 1": may return nothing', () => {
    const g = triggerGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, true);
    chooseNone(g);
    expect(count(g, 'p2', 'characters')).toBe(2);
    expect(count(g, 'p1', 'characters')).toBe(1);
  });

  it('declining the [Trigger]: nothing returns and the card goes to hand', () => {
    const g = triggerGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, false);
    expect(count(g, 'p2', 'characters')).toBe(2);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([E]);
  });
});
