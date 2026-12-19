/**
 * OP02-062 Monkey.D.Luffy (Blue Character, cost 6, 7000, types Straw Hat Crew / Impel Down).
 *
 * Card text: "[On Play] / [When Attacking] You may trash 2 cards from your hand: Return up to 1
 * Character with a cost of 4 or less to the owner's hand. Then, this Character gains [Double Attack]
 * during this turn."
 *
 * Q&A (OP02-062): you cannot activate the effect with fewer than 2 cards in hand (but you can still
 * play or attack); "up to 1" may be 0 Characters, and this Character still gains [Double Attack].
 * Rules: the Character may be yours or the opponent's, and returns to its owner's hand.
 */
import { describe, expect, it } from 'vitest';
import { attack, endTurn, noDefence, play } from '../helpers.ts';
import {
  accept,
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  decline,
  myTurn,
  offered,
  payWith,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { SC } from './helpers-op02-ind-g3.ts';
import type { TestGame } from '../../fixtures/index.ts';

const L = 'OP02-062';

function playGame(hand: string[] = [L, VAN.sai, VAN.marco, VAN.thatch]) {
  return myTurn(
    side(SC.crocLeader, BLUE, {
      hand,
      costArea: { active: 6, rested: 0 },
      characters: [SC.wanoVanilla],
    }),
    side(SC.luffy, RED, { characters: [VAN.hajrudin, VAN.kingdew] }),
  );
}
const luffyOf = (g: TestGame) => g.find('p1', 'characters', L);
const hasDA = (g: TestGame) => g.card(luffyOf(g)).keywords.includes('Double Attack');

/** Play Luffy, say yes, trash `sai` and `marco`. */
function startOnPlay(g: TestGame) {
  play(g, g.find('p1', 'hand', L));
  accept(g);
  payWith(g, [g.find('p1', 'hand', VAN.sai), g.find('p1', 'hand', VAN.marco)]);
}

describe('OP02-062 Monkey.D.Luffy: [On Play] trash 2: return up to 1 Character cost 4 or less, then [Double Attack]', () => {
  it('happy path: trashes 2 cards, returns the opponent’s cost 4 Character to its owner’s hand, gains [Double Attack]', () => {
    const g = playGame();
    startOnPlay(g);
    choose(g, [g.find('p2', 'characters', VAN.hajrudin)]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.marco, VAN.sai].sort());
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.hajrudin]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.kingdew]);
    expect(hasDA(g)).toBe(true);
  });

  it('offers Characters of cost 4 or less on both sides, not the cost 5 one', () => {
    const g = playGame();
    startOnPlay(g);
    expect(choiceCards(g)).toEqual([SC.wanoVanilla, VAN.hajrudin].sort());
  });

  it('your own Character can be returned, to your hand', () => {
    const g = playGame();
    startOnPlay(g);
    choose(g, [g.find('p1', 'characters', SC.wanoVanilla)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.thatch, SC.wanoVanilla].sort());
    expect(count(g, 'p2', 'hand')).toBe(0);
    expect(hasDA(g)).toBe(true);
  });

  it('Q&A: "up to 1" may be 0 Characters; the cards are trashed and Luffy still gains [Double Attack]', () => {
    const g = playGame();
    startOnPlay(g);
    chooseNone(g);
    expect(count(g, 'p1', 'trash')).toBe(2);
    expect(count(g, 'p2', 'characters')).toBe(2);
    expect(hasDA(g)).toBe(true);
  });

  it('"You may": declining trashes nothing and grants no [Double Attack]', () => {
    const g = playGame();
    play(g, g.find('p1', 'hand', L));
    decline(g);
    expect(count(g, 'p1', 'hand')).toBe(3);
    expect(count(g, 'p1', 'trash')).toBe(0);
    expect(count(g, 'p2', 'characters')).toBe(2);
    expect(hasDA(g)).toBe(false);
  });

  it('Q&A: with fewer than 2 cards in hand the effect cannot be used, but Luffy is still played', () => {
    const g = playGame([L, VAN.sai]);
    play(g, g.find('p1', 'hand', L));
    expect(offered(g, 'p1')).toBe(false);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([L, SC.wanoVanilla].sort());
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(hasDA(g)).toBe(false);
  });

  it('[Double Attack] lasts only this turn', () => {
    const g = playGame();
    startOnPlay(g);
    chooseNone(g);
    expect(hasDA(g)).toBe(true);
    endTurn(g);
    expect(hasDA(g)).toBe(false);
  });
});

describe('OP02-062 Monkey.D.Luffy: [When Attacking] trash 2: return up to 1 Character cost 4 or less, then [Double Attack]', () => {
  function atkGame() {
    return myTurn(
      side(SC.crocLeader, BLUE, {
        hand: [VAN.sai, VAN.marco, VAN.thatch],
        characters: [L],
      }),
      side(SC.luffy, RED, { characters: [VAN.hajrudin, VAN.kingdew] }),
    );
  }

  it('on attack: trash 2, return the target, and Luffy has [Double Attack]', () => {
    const g = atkGame();
    attack(g, luffyOf(g), g.leader('p2'));
    accept(g);
    payWith(g, [g.find('p1', 'hand', VAN.sai), g.find('p1', 'hand', VAN.marco)]);
    choose(g, [g.find('p2', 'characters', VAN.hajrudin)]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.hajrudin]);
    expect(hasDA(g)).toBe(true);
  });

  it('with [Double Attack] an unblocked hit on the Leader deals 2 damage', () => {
    const g = atkGame();
    attack(g, luffyOf(g), g.leader('p2'));
    accept(g);
    payWith(g, [g.find('p1', 'hand', VAN.sai), g.find('p1', 'hand', VAN.marco)]);
    chooseNone(g);
    noDefence(g);
    expect(g.life('p2')).toBe(2);
  });

  it('declining on attack: no [Double Attack], an unblocked hit deals 1 damage', () => {
    const g = atkGame();
    attack(g, luffyOf(g), g.leader('p2'));
    decline(g);
    expect(hasDA(g)).toBe(false);
    noDefence(g);
    expect(g.life('p2')).toBe(3);
  });

  it('Q&A: with 1 card in hand Luffy can attack but the effect is not offered', () => {
    const g = myTurn(
      side(SC.crocLeader, BLUE, { hand: [VAN.sai], characters: [L] }),
      side(SC.luffy, RED),
    );
    attack(g, luffyOf(g), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(false);
    expect(hasDA(g)).toBe(false);
  });
});
