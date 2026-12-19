/**
 * OP07-055 Snake Dance (Event, Blue, cost 2, type Kuja Pirates).
 *
 * Card text:
 *   "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then,
 *    return up to 1 of your Characters to the owner's hand."
 *   Trigger: "You may return 1 of your Characters to the owner's hand: Return up to 1 of your
 *    opponent's Characters with a cost of 5 or less to the owner's hand."
 *
 * Rules: CR 7-1-3-1-2 (cost paid, then the Counter resolves); "during this battle" ends with the
 * battle (RL-08); "up to" allows none (CR 8-4-4-1); a [Trigger] with a "you may" cost: if the cost
 * cannot be paid, the effect after the colon does not resolve (CR 8-3-1-3).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, isLegal, passBlock } from '../helpers.ts';
import {
  accept,
  BLUE,
  canCounterWith,
  choiceCards,
  choose,
  chooseIfAsked,
  chooseNone,
  count,
  eventCounterTargets,
  offered,
  RED,
  side,
  sortedIds,
  theirTurn,
  useCounter,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function counterGame(p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(G3.luffy, BLUE, {
      hand: [C.snakeDance],
      costArea: { active: 2, rested: 0 },
      characters: [VAN.mohji, VAN.sai],
      ...p1,
    }),
    side(G3.luffy, RED, { characters: [VAN.kingdew] }),
  );
  attack(g, g.find('p2', 'characters', VAN.kingdew), g.leader('p1'));
  passBlock(g);
  return g;
}

function cast(g: ReturnType<typeof counterGame>, target = g.leader('p1')) {
  useCounter(g, g.find('p1', 'hand', C.snakeDance), target);
  chooseIfAsked(g, [target]);
}

describe('OP07-055 Snake Dance: [Counter] +4000 this battle, then return up to 1 of your Characters', () => {
  it('happy path: the Leader gains +4000 (9000 beats the 7000 attacker), then a Character returns to hand', () => {
    const g = counterGame();
    const mohji = g.find('p1', 'characters', VAN.mohji);
    cast(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
    choose(g, [mohji]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.mohji]);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.snakeDance]);
  });

  it('target: the Leader or any of your Characters (not the opponent’s)', () => {
    const g = counterGame();
    const targets = eventCounterTargets(g, g.find('p1', 'hand', C.snakeDance));
    expect(targets.sort()).toEqual(
      [
        g.leader('p1'),
        g.find('p1', 'characters', VAN.mohji),
        g.find('p1', 'characters', VAN.sai),
      ].sort(),
    );
  });

  it('a Character may take the +4000', () => {
    const g = counterGame();
    const sai = g.find('p1', 'characters', VAN.sai);
    cast(g, sai);
    expect(g.power(sai)).toBe(8000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the return is "up to 1": choosing none leaves every Character on the field', () => {
    const g = counterGame();
    cast(g);
    chooseNone(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([VAN.mohji, VAN.sai].sort());
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('only your own Characters are offered to return, never the opponent’s', () => {
    const g = counterGame();
    cast(g);
    expect(choiceCards(g)).toEqual([VAN.mohji, VAN.sai].sort());
  });

  it('the Character that took the boost may itself be returned', () => {
    const g = counterGame();
    const sai = g.find('p1', 'characters', VAN.sai);
    cast(g, sai);
    choose(g, [sai]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.sai]);
  });

  it('"during this battle": the boost is gone once the battle ends', () => {
    const g = counterGame();
    cast(g);
    chooseNone(g);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('cost 2: with 2 active DON!! it can be used, with 1 it cannot', () => {
    expect(canCounterWith(counterGame(), counterGame().find('p1', 'hand', C.snakeDance))).toBe(
      true,
    );
    const g = counterGame({ costArea: { active: 1, rested: 3 } });
    expect(canCounterWith(g, g.find('p1', 'hand', C.snakeDance))).toBe(false);
  });

  it('with no Characters on the field the boost still applies and nothing is returned', () => {
    const g = counterGame({ characters: [] });
    cast(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(count(g, 'p1', 'hand')).toBe(0);
  });
});

describe('OP07-055 Snake Dance: [Trigger] return 1 of your Characters: return an opposing cost <=5 Character', () => {
  function triggerGame(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
    const g = theirTurn(
      side(G3.luffy, BLUE, {
        life: [C.snakeDance, ...fill(BLUE, 3)],
        characters: [VAN.mohji],
        ...p1,
      }),
      side(G3.luffy, RED, { characters: [VAN.kingdew, VAN.thatch, VAN.sai], ...p2 }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  function activateTrigger(g: ReturnType<typeof triggerGame>, own?: string) {
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    if (own) chooseIfAsked(g, [g.find('p1', 'characters', own)]);
  }

  it('happy path: the cost returns Mohji, then an opposing cost-5 Character returns to its owner’s hand', () => {
    const g = triggerGame();
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    activateTrigger(g);
    expect(choiceCards(g)).toEqual([VAN.kingdew, VAN.sai].sort());
    choose(g, [g.find('p2', 'characters', VAN.kingdew)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.mohji]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.kingdew]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.snakeDance]);
  });

  it('cost 6 (Thatch) is not a legal target', () => {
    const g = triggerGame();
    activateTrigger(g);
    expect(choiceCards(g)).not.toContain(VAN.thatch);
  });

  it('with several Characters of your own, you choose which one the cost returns', () => {
    const g = triggerGame({ characters: [VAN.mohji, VAN.marco] });
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    expect(choiceCards(g)).toEqual([VAN.marco, VAN.mohji].sort());
    choose(g, [g.find('p1', 'characters', VAN.marco)]);
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([VAN.mohji]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.sai]);
  });

  it('CR 8-3-1-3: with no Character of your own the cost cannot be paid, so the [Trigger] cannot be activated', () => {
    const g = triggerGame({ characters: [] });
    expect(isLegal(g, { type: 'trigger', activate: true })).toBe(false);
    act(g, { type: 'trigger', activate: false });
    expect(count(g, 'p2', 'characters')).toBe(3);
    expect(count(g, 'p2', 'hand')).toBe(0);
  });

  it('not activating the [Trigger] adds Snake Dance to hand and returns nothing', () => {
    const g = triggerGame();
    act(g, { type: 'trigger', activate: false });
    expect(sortedIds(g, 'p1', 'hand')).toEqual([C.snakeDance]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([VAN.mohji]);
    expect(count(g, 'p2', 'characters')).toBe(3);
  });

  it('"up to 1": after paying, the opposing Character can be left alone', () => {
    const g = triggerGame();
    activateTrigger(g);
    chooseNone(g);
    expect(count(g, 'p2', 'characters')).toBe(3);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.mohji]);
  });
});
