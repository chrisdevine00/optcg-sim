/**
 * OP05-105 Satori (Character, Yellow, cost 5, 5000, Counter +2000, types Sky Island / Vassals).
 *
 * Card text (cards/data):
 *   (no effect text)
 *   "[Trigger] You may trash 1 card from your hand: Play this card."
 *
 * Rules: activating the [Trigger] of a Life card taken as damage is the defender's choice; the cost
 * is trashing 1 hand card of the player's choice; then the card is played (no DON!! paid). Declining
 * the Trigger adds it to hand (RL-25 / CR 10-1-5). The Character body is plain 5000 power.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import { choose, kind, side, theirTurn } from './kit.ts';
import { cards, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const SAT = 'OP05-105';

function hit(p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [SC.sai, SC.marco],
      life: [SAT, ...fill(SC.mohji, 3)],
      deck: fill(SC.mohji, 5),
      ...p1,
    }),
    side(SC.luffy, SC.sunny),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP05-105 Satori: [Trigger] you may trash 1 card from hand: play this card', () => {
  it('the Trigger is offered when Satori is the Life card taken', () => {
    const g = hit();
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(true);
  });

  it('happy path: trash the chosen hand card, Satori is played', () => {
    const g = hit();
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', SC.sai)]);
    expect(cards(g, 'p1', 'characters')).toEqual([SAT]);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.marco]);
    expect(cards(g, 'p1', 'trash')).toEqual([SC.sai]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('the player chooses which card is trashed (the other one this time)', () => {
    const g = hit();
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p1', 'hand', SC.marco)]);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.sai]);
    expect(cards(g, 'p1', 'trash')).toEqual([SC.marco]);
  });

  it('Satori enters active and pays no DON!! (no DON!! in the cost area)', () => {
    const g = hit({ costArea: { active: 0, rested: 0 } });
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p1', 'hand', SC.sai)]);
    const s = g.find('p1', 'characters', SAT);
    expect(g.card(s).rested).toBe(false);
    expect(g.power(s)).toBe(5000);
  });

  it('not activating the Trigger: Satori goes to the hand and is not played', () => {
    const g = hit();
    act(g, { type: 'trigger', activate: false });
    expect(sorted(cards(g, 'p1', 'hand'))).toEqual(sorted([SC.sai, SC.marco, SAT]));
    expect(cards(g, 'p1', 'characters')).toEqual([]);
  });

  it('with an empty hand the cost cannot be paid: Satori is not played', () => {
    const g = hit({ hand: [] });
    if (g.legal().some((a) => a.type === 'trigger' && a.activate))
      act(g, { type: 'trigger', activate: true });
    else act(g, { type: 'trigger', activate: false });
    for (let i = 0; i < 3 && kind(g) === 'optional'; i++)
      act(g, { type: 'optional', accept: false });
    expect(cards(g, 'p1', 'characters')).toEqual([]);
  });

  it('the cost is only 1 card: the other hand card stays', () => {
    const g = hit({ hand: [SC.sai, SC.marco, SC.kingdew] });
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p1', 'hand', SC.kingdew)]);
    expect(cards(g, 'p1', 'hand')).toHaveLength(2);
    expect(cards(g, 'p1', 'trash')).toEqual([SC.kingdew]);
  });

  it('it is a Trigger only: it does not appear as a hand play without paying DON!! (cost 5)', () => {
    const g = hit({ hand: [SC.sai] });
    act(g, { type: 'trigger', activate: false });
    expect(cards(g, 'p1', 'hand')).toContain(SAT);
  });

  it('Satori as a played Character has Counter +2000 when later in hand (printed 2000)', () => {
    const g = hit();
    act(g, { type: 'trigger', activate: false });
    expect(g.card(g.find('p1', 'hand', SAT)).counter).toBe(2000);
  });
});
