/**
 * OP07-112 Lucy (Character, Yellow, cost 6, 7000, no Counter, types Revolutionary Army / Dressrosa).
 *
 * Card text (cards/data):
 *   "[When Attacking] [Once Per Turn] You may add 1 card from the top or bottom of your Life cards to
 *    your hand: You may rest up to 1 of your opponent's Characters with a cost of 4 or less. Then,
 *    if you have 1 or less Life cards, add up to 1 card from the top of your deck to the top of your
 *    Life cards."
 *
 * Rules: the cost is optional and paid in full (RL-31); the Life condition is read after the cost is
 * paid, when that part resolves (CR 8-4-1-1); "up to 1" allows 0 (CR 8-4-4-1). Adding the deck card
 * to Life puts it on top of the Life area.
 */
import { describe, expect, it } from 'vitest';
import { attack, decision, fill } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  decline,
  LEAD,
  myTurn,
  offered,
  RED,
  side,
  VAN,
} from './kit.ts';
import { C, LD, pickOption } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(life: string[], p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(LD.vegapunk, VAN.mohji, {
      life,
      characters: [C.lucy],
      deck: [VAN.hajrudin, ...fill(VAN.sunny, 10)],
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [VAN.sai, VAN.hajrudin, VAN.kingdew] }),
  );
  attack(g, g.find('p1', 'characters', C.lucy), g.leader('p2'));
  return g;
}

describe('OP07-112 Lucy: [When Attacking] [Once Per Turn] add a Life card to hand: rest a cost-4-or-less Character', () => {
  it('happy path (3 Life): top Life card to hand, a cost-4 Character is rested; no Life added (2 left)', () => {
    const g = game([VAN.hajrudin, VAN.kingdew, VAN.thatch]);
    accept(g);
    pickOption(g, 'top');
    choose(g, [g.find('p2', 'characters', VAN.hajrudin)]);
    expect(g.card(g.find('p2', 'characters', VAN.hajrudin)).rested).toBe(true);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([VAN.hajrudin]);
    expect(g.life('p1')).toBe(2);
    expect(offered(g, 'p1')).toBe(false);
    expect(g.zone('p1', 'deck')).toHaveLength(11);
  });

  it('bottom: the bottom Life card goes to hand', () => {
    const g = game([VAN.hajrudin, VAN.kingdew, VAN.thatch]);
    accept(g);
    pickOption(g, 'bottom');
    chooseNone(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([VAN.thatch]);
  });

  it('only cost 4 or less is offered (cost 5 is not)', () => {
    const g = game([VAN.hajrudin, VAN.kingdew, VAN.thatch]);
    accept(g);
    pickOption(g, 'top');
    expect(choiceCards(g).sort()).toEqual([VAN.sai, VAN.hajrudin].sort());
  });

  it('"rest": the Character is rested, not K.O.’d or removed', () => {
    const g = game([VAN.hajrudin, VAN.kingdew, VAN.thatch]);
    accept(g);
    pickOption(g, 'top');
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(g.zone('p2', 'trash')).toHaveLength(0);
  });

  it('2 Life: after paying, 1 Life is left, so the top deck card is added to the top of Life', () => {
    const g = game([VAN.hajrudin, VAN.kingdew]);
    accept(g);
    pickOption(g, 'top');
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    if (offered(g, 'p1')) accept(g);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([VAN.hajrudin, VAN.kingdew]);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('1 Life: after paying, 0 Life is left, and the deck card is added (1 Life)', () => {
    const g = game([VAN.hajrudin]);
    accept(g);
    pickOption(g, 'top');
    chooseNone(g);
    if (offered(g, 'p1')) accept(g);
    expect(g.life('p1')).toBe(1);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([VAN.hajrudin]);
  });

  it('"Then, if 1 or less Life": the Life top-up is not tied to resting a Character (rest none, still added)', () => {
    const g = game([VAN.hajrudin, VAN.kingdew]);
    accept(g);
    pickOption(g, 'top');
    chooseNone(g);
    if (offered(g, 'p1')) accept(g);
    expect(g.life('p1')).toBe(2);
  });

  it('"up to 1": the top-up may be declined, leaving Life at 1', () => {
    const g = game([VAN.hajrudin, VAN.kingdew]);
    accept(g);
    pickOption(g, 'top');
    chooseNone(g);
    if (offered(g, 'p1')) decline(g);
    expect(g.life('p1')).toBe(1);
    expect(g.zone('p1', 'deck')).toHaveLength(11);
  });

  it('"You may": declining the cost does nothing (no rest, no Life change)', () => {
    const g = game([VAN.hajrudin, VAN.kingdew]);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p2', 'characters').every((c) => !c.rested)).toBe(true);
    expect(decision(g)).toMatchObject({ kind: 'block' });
  });

  it('with no Life cards the cost cannot be paid: nothing happens and no Life is added', () => {
    const g = game([]);
    if (offered(g, 'p1')) {
      try {
        accept(g);
      } catch {
        /* cannot accept */
      }
    }
    expect(g.life('p1')).toBe(0);
    expect(g.zone('p2', 'characters').every((c) => !c.rested)).toBe(true);
  });
});
