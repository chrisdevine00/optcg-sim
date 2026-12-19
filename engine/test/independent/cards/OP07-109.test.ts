/**
 * OP07-109 Monkey.D.Luffy (Character, Yellow, cost 5, 6000, Counter +1000, types Straw Hat Crew /
 * The Four Emperors / Egghead).
 *
 * Card text (cards/data):
 *   "[Activate: Main] You may trash this Character: If you have 2 or less Life cards, K.O. up to 1
 *    of your opponent's Characters with a cost of 4 or less. Then, draw 1 card."
 *   "[Trigger] K.O. up to 1 of your opponent's Characters with a cost of 4 or less."
 *
 * Rules: "You may <cost>:" the cost is optional (RL-31); the Life condition is read when the effect
 * resolves, after the cost is paid (CR 8-4-1-1); "up to 1" allows 0 (CR 8-4-4-1). An [Activate: Main]
 * has no summoning-sickness restriction. A [Trigger] costs nothing (RL-25).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import {
  activate,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  count,
  myTurn,
  LEAD,
  RED,
  side,
  theirTurn,
  VAN,
} from './kit.ts';
import { C, LD } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(life: number, p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(LD.vegapunk, VAN.mohji, {
      life: fill(VAN.mohji, life),
      characters: [C.luffy109],
      deck: [VAN.hajrudin, ...fill(VAN.sunny, 10)],
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [VAN.sai, VAN.hajrudin, VAN.kingdew], ...p2 }),
  );
}

describe('OP07-109 Luffy: [Activate: Main] trash this Character: K.O. cost 4 or less, then draw 1', () => {
  it('happy path (2 Life): Luffy is trashed, a cost-4 Character is K.O.’d and I draw 1', () => {
    const g = game(2);
    const hand = count(g, 'p1', 'hand');
    activate(g, g.find('p1', 'characters', C.luffy109));
    choose(g, [g.find('p2', 'characters', VAN.hajrudin)]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.luffy109]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VAN.hajrudin]);
    expect(count(g, 'p1', 'hand')).toBe(hand + 1);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toContain(VAN.hajrudin);
  });

  it('only cost 4 or less is offered (cost 5 is not)', () => {
    const g = game(2);
    activate(g, g.find('p1', 'characters', C.luffy109));
    expect(choiceCards(g).sort()).toEqual([VAN.sai, VAN.hajrudin].sort());
  });

  it('1 Life and 0 Life meet the condition', () => {
    for (const life of [1, 0]) {
      const g = game(life);
      activate(g, g.find('p1', 'characters', C.luffy109));
      expect(choiceCards(g)).toContain(VAN.sai);
    }
  });

  it('3 Life: the cost may be paid but nothing is K.O.’d (the condition fails)', () => {
    const g = game(3);
    activate(g, g.find('p1', 'characters', C.luffy109));
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.luffy109]);
  });

  it('"up to 1": choosing no target still draws 1 card', () => {
    const g = game(2);
    const hand = count(g, 'p1', 'hand');
    activate(g, g.find('p1', 'characters', C.luffy109));
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(count(g, 'p1', 'hand')).toBe(hand + 1);
  });

  it('"You may": not activating leaves Luffy on the field and K.O.s nothing', () => {
    const g = game(2);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.luffy109]);
    expect(canActivate(g, g.find('p1', 'characters', C.luffy109))).toBe(true);
    expect(decision(g)).toMatchObject({ kind: 'main' });
  });

  it('only the opponent’s Characters are offered (my own cost-1 Character is not)', () => {
    const g = game(2, { characters: [C.luffy109, VAN.sunny] });
    activate(g, g.find('p1', 'characters', C.luffy109));
    expect(choiceCards(g)).not.toContain(VAN.sunny);
  });

  it('it can be activated the turn it was played (no summoning-sickness limit on [Activate: Main])', () => {
    const g = game(2, { characters: [{ card: C.luffy109, playedThisTurn: true }] });
    expect(canActivate(g, g.find('p1', 'characters', C.luffy109))).toBe(true);
  });
});

describe('OP07-109 Luffy: [Trigger] K.O. up to 1 of the opponent’s cost-4-or-less Characters', () => {
  function trig() {
    const g = theirTurn(
      side(LD.vegapunk, VAN.mohji, { life: [C.luffy109, ...fill(VAN.mohji, 3)] }),
      side(LEAD.luffy, RED, { characters: [VAN.sai, VAN.hajrudin, VAN.kingdew] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('activating K.O.s the chosen cost-4-or-less Character regardless of my Life; Luffy is trashed', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g).sort()).toEqual([VAN.sai, VAN.hajrudin].sort());
    choose(g, [g.find('p2', 'characters', VAN.hajrudin)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VAN.hajrudin]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.luffy109]);
    expect(decision(g)).toMatchObject({ kind: 'main', player: 'p2' });
  });

  it('"up to 1": the Trigger can K.O. nothing', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
});
