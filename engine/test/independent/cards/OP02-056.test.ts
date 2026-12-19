/**
 * OP02-056 Donquixote Doflamingo (Blue Character, cost 1, 2000, types Donquixote Pirates / Seven
 * Warlords).
 *
 * Card text: "[On Play] Look at 3 cards from the top of your deck and place them at the top or bottom
 * of the deck in any order. [DON!! x1] [When Attacking] You may trash 1 card from your hand: Place up
 * to 1 of your opponent's Characters with a cost of 1 or less at the bottom of the owner's deck."
 *
 * Rules: [DON!! x1] means 1 or more DON!! given to this card. The 3 looked-at cards go together to
 * the top or together to the bottom (OP17 Q23 / ST-38 rulings), in an order the player picks.
 * "Up to 1" allows none.
 */
import { describe, expect, it } from 'vitest';
import { attack, play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  kind,
  myTurn,
  offered,
  outcomes,
  payWith,
  RED,
  side,
  sortedIds,
  VAN,
  accept,
  decline,
} from './kit.ts';
import { orderAny, placeAt, SC, zoneIds } from './helpers-op02-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const D = 'OP02-056';
const TOP3 = [VAN.marco, VAN.thatch, VAN.kingdew];

function playGame() {
  return myTurn(
    side(SC.crocLeader, BLUE, {
      hand: [D],
      costArea: { active: 1, rested: 0 },
      deck: [...TOP3, VAN.hajrudin, ...Array.from({ length: 10 }, () => BLUE)],
    }),
    side(SC.luffy, RED),
  );
}

describe('OP02-056 Doflamingo: [On Play] look at 3, place at the top or bottom in any order', () => {
  it('top: the same 3 cards stay on top, the 4th card is still 4th', () => {
    const g = playGame();
    play(g, g.find('p1', 'hand', D));
    placeAt(g, 'top');
    orderAny(g);
    expect(zoneIds(g, 'p1', 'deck').slice(0, 3).sort()).toEqual([...TOP3].sort());
    expect(zoneIds(g, 'p1', 'deck')[3]).toBe(VAN.hajrudin);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('bottom: the 3 cards go to the bottom, the 4th card is now on top', () => {
    const g = playGame();
    play(g, g.find('p1', 'hand', D));
    placeAt(g, 'bottom');
    orderAny(g);
    const deck = zoneIds(g, 'p1', 'deck');
    expect(deck[0]).toBe(VAN.hajrudin);
    expect(deck.slice(-3).sort()).toEqual([...TOP3].sort());
    expect(deck).toHaveLength(14);
  });

  it('none of the looked-at cards is drawn or trashed: hand and trash are unchanged', () => {
    const g = playGame();
    play(g, g.find('p1', 'hand', D));
    placeAt(g, 'bottom');
    orderAny(g);
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(count(g, 'p1', 'trash')).toBe(0);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([D]);
  });

  it('"in any order": all 6 orders of the 3 cards can be reached on top', () => {
    const g = playGame();
    play(g, g.find('p1', 'hand', D));
    placeAt(g, 'top');
    const out = outcomes(g, 'p1', (x) => zoneIds(x, 'p1', 'deck').slice(0, 3).join('>'));
    expect(out.size).toBe(6);
  });

  it('"in any order": all 6 orders of the 3 cards can be reached on the bottom', () => {
    const g = playGame();
    play(g, g.find('p1', 'hand', D));
    placeAt(g, 'bottom');
    const out = outcomes(g, 'p1', (x) => zoneIds(x, 'p1', 'deck').slice(-3).join('>'));
    expect(out.size).toBe(6);
  });

  it('a different card was looked at only if it was in the top 3: the 4th card is never moved', () => {
    const g = playGame();
    play(g, g.find('p1', 'hand', D));
    placeAt(g, 'bottom');
    orderAny(g);
    expect(zoneIds(g, 'p1', 'deck').slice(0, 1)).toEqual([VAN.hajrudin]);
  });
});

describe('OP02-056 Doflamingo: [DON!! x1] [When Attacking] trash 1: bottom-deck an opposing Character, cost 1 or less', () => {
  function atkGame(don: number, p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
    return myTurn(
      side(SC.crocLeader, BLUE, {
        hand: [VAN.sai, VAN.marco],
        characters: [{ card: D, don }],
        ...p1,
      }),
      side(SC.luffy, RED, { characters: [SC.mohji, VAN.komachiyo, VAN.sai], ...p2 }),
    );
  }
  const go = (g: TestGame) => attack(g, g.find('p1', 'characters', D), g.leader('p2'));

  it('with 1 DON!! given: pay by trashing 1 card, then the cost 1 Character goes to the bottom of its owner’s deck', () => {
    const g = atkGame(1);
    go(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payWith(g, [g.find('p1', 'hand', VAN.sai)]);
    const target = g.find('p2', 'characters', SC.mohji);
    choose(g, [target]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.sai]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.komachiyo, VAN.sai].sort());
    const deck = g.zone('p2', 'deck');
    expect(deck[deck.length - 1]!.card).toBe(SC.mohji);
    expect(count(g, 'p2', 'trash')).toBe(0);
  });

  it('offers cost 1 Characters only: the cost 2 Character is not a target', () => {
    const g = atkGame(1);
    go(g);
    accept(g);
    payWith(g, [g.find('p1', 'hand', VAN.sai)]);
    expect(choiceCards(g)).toEqual([VAN.komachiyo, SC.mohji].sort());
  });

  it('[DON!! x1] means 1 or more: 2 DON!! given also works', () => {
    const g = atkGame(2);
    go(g);
    expect(offered(g, 'p1')).toBe(true);
  });

  it('with no DON!! given the ability is inactive: nothing is offered', () => {
    const g = atkGame(0);
    go(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(kind(g)).not.toBe('choose');
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(count(g, 'p2', 'characters')).toBe(3);
  });

  it('"You may": declining trashes nothing and moves nothing', () => {
    const g = atkGame(1);
    go(g);
    decline(g);
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(count(g, 'p1', 'trash')).toBe(0);
    expect(count(g, 'p2', 'characters')).toBe(3);
  });

  it('with an empty hand the cost cannot be paid: nothing moves', () => {
    const g = atkGame(1, { hand: [] });
    go(g);
    if (offered(g, 'p1')) accept(g);
    expect(count(g, 'p2', 'characters')).toBe(3);
    expect(count(g, 'p2', 'deck')).toBe(15);
  });

  it('"up to 1": after paying, the player may place nothing', () => {
    const g = atkGame(1);
    go(g);
    accept(g);
    payWith(g, [g.find('p1', 'hand', VAN.sai)]);
    chooseNone(g);
    expect(count(g, 'p2', 'characters')).toBe(3);
  });

  it('places only 1 even when two cost 1 Characters are eligible', () => {
    const g = atkGame(1);
    go(g);
    accept(g);
    payWith(g, [g.find('p1', 'hand', VAN.sai)]);
    choose(g, [g.find('p2', 'characters', VAN.komachiyo)]);
    expect(count(g, 'p2', 'characters')).toBe(2);
    expect(count(g, 'p2', 'deck')).toBe(16);
  });

  it('only the opponent’s Characters are targets, not your own cost 1 Character', () => {
    const g = atkGame(1, { characters: [{ card: D, don: 1 }, SC.mohji] });
    go(g);
    accept(g);
    payWith(g, [g.find('p1', 'hand', VAN.sai)]);
    const own = g.find('p1', 'characters', SC.mohji);
    expect(choiceCards(g)).toEqual([VAN.komachiyo, SC.mohji].sort());
    choose(g, [g.find('p2', 'characters', SC.mohji)]);
    expect(g.zone('p1', 'characters').map((c) => c.instance)).toContain(own);
  });
});
