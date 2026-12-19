/**
 * OP07-094 Shave (Event, Black, cost 1, type CP9).
 *
 * Card text (cards/data):
 *   "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle.
 *    Then, if you have 10 or more cards in your trash, return up to 1 of your Characters with a
 *    type including "CP" to the owner's hand."
 *   "[Trigger] Return up to 1 of your Characters to the owner's hand."
 *
 * Rules: an Event is trashed as it is used (CR 7-1-3-1-2), so it counts in the trash when its
 * effect resolves. Q25: with 9 cards in the trash when activated, the return still happens
 * (the Event makes 10). "Up to 1" allows 0 (CR 8-4-4-1). DON!! given to a returned Character go to
 * the cost area rested (CR 6-5-5-4).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import {
  chooseIfAsked,
  choiceCards,
  choose,
  chooseNone,
  donOf,
  settleYes,
  theirTurn,
  useCounter,
  side,
  VAN,
  LEAD,
  RED,
} from './kit.ts';
import { C, LD, theirs } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

function counterGame(p1: Partial<PlayerSpec> = {}) {
  const g = theirs(
    { hand: [C.shave], costArea: { active: 1, rested: 0 }, ...p1 },
    { characters: [VAN.sai] },
  );
  attack(g, g.find('p2', 'characters', VAN.sai), g.leader('p1'));
  passBlock(g);
  return g;
}

describe('OP07-094 Shave: [Counter] +2000, then bounce a CP Character with 10+ in trash', () => {
  it('happy path: the Leader gains +2000 power during this battle', () => {
    const g = counterGame();
    useCounter(g, g.find('p1', 'hand', C.shave), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('a Character can be the target of the +2000', () => {
    const g = counterGame({ characters: [C.hattori] });
    const h = g.find('p1', 'characters', C.hattori);
    useCounter(g, g.find('p1', 'hand', C.shave), h);
    chooseIfAsked(g, [h]);
    expect(g.power(h)).toBe(2000);
  });

  it('the +2000 ends with the battle', () => {
    const g = counterGame();
    useCounter(g, g.find('p1', 'hand', C.shave), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('10 or more cards in trash: up to 1 of my CP Characters returns to hand', () => {
    const g = counterGame({ characters: [C.hattori, VAN.marco], trash: fill(VAN.sunny, 10) });
    const h = g.find('p1', 'characters', C.hattori);
    useCounter(g, g.find('p1', 'hand', C.shave), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(choiceCards(g)).toEqual([C.hattori]);
    choose(g, [h]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([VAN.marco]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.hattori]);
  });

  it('Q25: with 9 cards in the trash when activated, the Event itself makes 10 and the return happens', () => {
    const g = counterGame({ characters: [C.hattori], trash: fill(VAN.sunny, 9) });
    useCounter(g, g.find('p1', 'hand', C.shave), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(choiceCards(g)).toEqual([C.hattori]);
    choose(g, [g.find('p1', 'characters', C.hattori)]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.hattori]);
  });

  it('with 8 cards in the trash (9 with the Event) the return does not happen', () => {
    const g = counterGame({ characters: [C.hattori], trash: fill(VAN.sunny, 8) });
    useCounter(g, g.find('p1', 'hand', C.shave), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.hattori]);
    expect(decision(g)?.kind).toBe('counter');
  });

  it('"up to 1": the return can be skipped', () => {
    const g = counterGame({ characters: [C.hattori], trash: fill(VAN.sunny, 10) });
    useCounter(g, g.find('p1', 'hand', C.shave), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    chooseNone(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('only Characters whose type includes "CP" can return (a non-CP Character is never offered)', () => {
    const g = counterGame({ characters: [VAN.marco, VAN.sai], trash: fill(VAN.sunny, 10) });
    useCounter(g, g.find('p1', 'hand', C.shave), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(choiceCards(g)).toEqual([]);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
  });
});

describe('OP07-094 Shave: [Trigger] return up to 1 of your Characters to hand', () => {
  function triggerGame() {
    const g = theirTurn(
      side(LD.lucci, VAN.sunny, {
        life: [C.shave, ...fill(VAN.sunny, 3)],
        characters: [{ card: VAN.marco, don: 1 }, C.hattori],
      }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('activating returns any one of your Characters (not only CP) to hand; the DON!! returns rested', () => {
    const g = triggerGame();
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(choiceCards(g).sort()).toEqual([C.hattori, VAN.marco].sort());
    choose(g, [g.find('p1', 'characters', VAN.marco)]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([VAN.marco]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.shave]);
    expect(donOf(g, 'p1').given).toBe(0);
  });
});
