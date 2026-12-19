/**
 * OP07-116 Blaze Slice (Event, Yellow, cost 1, types Land of Wano / The Akazaya Nine).
 *
 * Card text (cards/data):
 *   "[Main] / [Counter] Up to 1 of your Leader or Character cards gains +1000 power during this
 *    turn. Then, if your opponent has 2 or less Life cards, rest up to 1 of your opponent's
 *    Characters with a cost of 4 or less."
 *   "[Trigger] Rest up to 1 of your opponent's Characters with a cost of 4 or less."
 *
 * Rules: "during this turn" lasts to the end of the turn, past the battle (RL-08); the Life
 * condition is on the opponent's Life and is read when that part resolves; "up to 1" allows 0
 * (CR 8-4-4-1); resting is not removal.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, endTurn, fill, passBlock, play } from '../helpers.ts';
import {
  chooseIfAsked,
  choiceCards,
  choose,
  chooseNone,
  LEAD,
  myTurn,
  RED,
  side,
  theirTurn,
  useCounter,
  VAN,
} from './kit.ts';
import { C, LD, theirs } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

function mainGame(oppLife: number, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(LD.vegapunk, VAN.mohji, {
      hand: [C.blaze],
      costArea: { active: 1, rested: 0 },
      characters: [VAN.marco],
    }),
    side(LEAD.luffy, RED, {
      life: fill(RED, oppLife),
      characters: [VAN.sai, VAN.hajrudin, VAN.kingdew],
      ...p2,
    }),
  );
}

describe('OP07-116 Blaze Slice: [Main] +1000 this turn, then rest a cost-4-or-less Character if the opponent has 2 or less Life', () => {
  it('happy path (opponent 2 Life): Leader +1000 this turn and a cost-4 Character is rested', () => {
    const g = mainGame(2);
    play(g, g.find('p1', 'hand', C.blaze));
    choose(g, [g.leader('p1')]);
    choose(g, [g.find('p2', 'characters', VAN.hajrudin)]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.card(g.find('p2', 'characters', VAN.hajrudin)).rested).toBe(true);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.blaze]);
  });

  it('a Character can receive the +1000', () => {
    const g = mainGame(3);
    play(g, g.find('p1', 'hand', C.blaze));
    choose(g, [g.find('p1', 'characters', VAN.marco)]);
    expect(g.power(g.find('p1', 'characters', VAN.marco))).toBe(6000);
  });

  it('the opponent has 3 Life: the +1000 applies but nothing is rested and no choice is asked', () => {
    const g = mainGame(3);
    play(g, g.find('p1', 'hand', C.blaze));
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.zone('p2', 'characters').every((c) => !c.rested)).toBe(true);
  });

  it('the opponent has 1 or 0 Life: the rest part applies too', () => {
    for (const life of [1, 0]) {
      const g = mainGame(life);
      play(g, g.find('p1', 'hand', C.blaze));
      choose(g, [g.leader('p1')]);
      expect(choiceCards(g)).toContain(VAN.sai);
    }
  });

  it('the condition is about the opponent’s Life, not mine (my 4 Life, their 2)', () => {
    const g = mainGame(2);
    play(g, g.find('p1', 'hand', C.blaze));
    choose(g, [g.leader('p1')]);
    expect(g.life('p1')).toBe(4);
    expect(choiceCards(g).length).toBeGreaterThan(0);
  });

  it('only cost 4 or less is offered (cost 5 is not)', () => {
    const g = mainGame(2);
    play(g, g.find('p1', 'hand', C.blaze));
    choose(g, [g.leader('p1')]);
    expect(choiceCards(g).sort()).toEqual([VAN.sai, VAN.hajrudin].sort());
  });

  it('"up to 1": both parts may be skipped', () => {
    const g = mainGame(2);
    play(g, g.find('p1', 'hand', C.blaze));
    chooseNone(g);
    if (choiceCards(g).length) chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.zone('p2', 'characters').every((c) => !c.rested)).toBe(true);
  });

  it('"during this turn": the +1000 ends when the turn ends', () => {
    const g = mainGame(3);
    play(g, g.find('p1', 'hand', C.blaze));
    choose(g, [g.leader('p1')]);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});

describe('OP07-116 Blaze Slice: [Counter]', () => {
  function counter(oppLife: number) {
    const g = theirs(
      { hand: [C.blaze], costArea: { active: 1, rested: 0 } },
      { life: fill(RED, oppLife), characters: [VAN.sai, VAN.hajrudin] },
    );
    attack(g, g.find('p2', 'characters', VAN.sai), g.leader('p1'));
    passBlock(g);
    return g;
  }

  it('Counter: Leader gets +1000 and the cost-4 Character is rested when the opponent has 2 Life', () => {
    const g = counter(2);
    useCounter(g, g.find('p1', 'hand', C.blaze), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    choose(g, [g.find('p2', 'characters', VAN.hajrudin)]);
    expect(g.card(g.find('p2', 'characters', VAN.hajrudin)).rested).toBe(true);
  });

  it('Counter: the +1000 lasts the whole turn, not only the battle', () => {
    const g = counter(3);
    useCounter(g, g.find('p1', 'hand', C.blaze), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(6000);
  });
});

describe('OP07-116 Blaze Slice: [Trigger] rest up to 1 cost-4-or-less opposing Character', () => {
  function trig() {
    const g = theirTurn(
      side(LD.vegapunk, VAN.mohji, { life: [C.blaze, ...fill(VAN.mohji, 2)] }),
      side(LEAD.luffy, RED, { life: fill(RED, 4), characters: [VAN.sai, VAN.kingdew, VAN.thatch] }),
    );
    attack(g, g.find('p2', 'characters', VAN.thatch), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('the chosen cost-4-or-less Character is rested regardless of the Life counts', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g)).toEqual([VAN.sai]);
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).rested).toBe(true);
  });

  it('"up to 1": the Trigger can rest nothing', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).rested).toBe(false);
  });
});
