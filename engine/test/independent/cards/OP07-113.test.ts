/**
 * OP07-113 Roronoa Zoro (Character, Yellow, cost 5, 6000, Counter +1000, types Straw Hat Crew /
 * Egghead). No effect text on the field.
 *
 * Card text (cards/data):
 *   "[Trigger] If your Leader has the {Egghead} type, rest up to 1 of your opponent's Leader or
 *    Character cards."
 *
 * Rules: "has the {Egghead} type" is read on the Leader (Vegapunk is Scientist / Egghead); "up to 1"
 * allows 0 (CR 8-4-4-1); a [Trigger] costs nothing and the card is trashed afterwards (RL-25).
 * A rested Leader or Character stays on the field.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  LEAD,
  RED,
  settleYes,
  side,
  theirTurn,
  VAN,
} from './kit.ts';
import { C, LD } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

function trig(leader: string, p2: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(leader, VAN.mohji, { life: [C.zoro, ...fill(VAN.mohji, 2)], characters: [VAN.sunny] }),
    side(LEAD.luffy, RED, { characters: [VAN.sai, VAN.thatch], ...p2 }),
  );
  attack(g, g.find('p2', 'characters', VAN.thatch), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP07-113 Zoro: [Trigger] with an {Egghead} Leader, rest up to 1 of the opponent’s Leader or Characters', () => {
  it('happy path: an opposing Character of any cost is rested', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    const sai = g.find('p2', 'characters', VAN.sai);
    choose(g, [sai]);
    expect(g.card(sai).rested).toBe(true);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.zoro]);
  });

  it('the opponent’s Leader can be rested', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.leader('p2')]);
    expect(g.card(g.leader('p2')).rested).toBe(true);
  });

  it('only the opponent’s cards are offered: their Leader and Characters, none of mine', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    const offeredCards = choiceCards(g);
    expect(offeredCards).toContain(LEAD.luffy);
    expect(offeredCards).toContain(VAN.sai);
    expect(offeredCards).not.toContain(VAN.sunny);
    expect(offeredCards).not.toContain(LD.vegapunk);
  });

  it('"up to 1": nothing needs to be rested', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(g.card(g.leader('p2')).rested).toBe(false);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.zoro]);
  });

  it('a non-Egghead Leader: the condition fails and nothing is rested', () => {
    const g = trig(LD.lucci);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.card(g.leader('p2')).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).rested).toBe(false);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.zoro]);
  });

  it('declining the Trigger adds Zoro to hand and rests nothing', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.zoro]);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).rested).toBe(false);
  });

  it('Zoro is not played by its Trigger (it only rests)', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([VAN.sunny]);
  });

  it('after resolving, the opponent continues their Main Phase', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(decision(g)).toMatchObject({ kind: 'main', player: 'p2' });
  });
});
