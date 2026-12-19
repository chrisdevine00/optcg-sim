/**
 * OP07-102 Jinbe (Character, Yellow, cost 5, 6000, Counter +1000, types Fish-Man / Straw Hat Crew /
 * Egghead). No effect text on the field.
 *
 * Card text (cards/data):
 *   "[Trigger] Return up to 1 of your opponent's Characters with a cost of 4 or less to the owner's
 *    hand and add this card to your hand."
 *
 * Rules: a [Trigger] costs nothing (RL-25, CR 10-1-5); "up to 1" allows 0 (CR 8-4-4-1); the card is
 * added to hand by the effect's second part instead of being trashed. DON!! given to a returned
 * Character go to its owner's cost area rested (CR 6-5-5-4).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  donOf,
  LEAD,
  RED,
  settleYes,
  side,
  theirTurn,
  VAN,
} from './kit.ts';
import { C, LD } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

function trig(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(LD.vegapunk, VAN.mohji, { life: [C.jinbe, ...fill(VAN.mohji, 2)], ...p1 }),
    side(LEAD.luffy, RED, { characters: [VAN.sai, VAN.hajrudin, VAN.kingdew], ...p2 }),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP07-102 Jinbe: [Trigger] return a cost-4-or-less opposing Character and add this card to hand', () => {
  it('happy path: the chosen Character returns to its owner’s hand and Jinbe goes to my hand', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', VAN.hajrudin)]);
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([VAN.hajrudin]);
    expect(
      g
        .zone('p2', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.sai, VAN.kingdew].sort());
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.jinbe]);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('cost 4 or less only: cost 2 and 4 are offered, cost 5 is not', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g).sort()).toEqual([VAN.sai, VAN.hajrudin].sort());
  });

  it('only the opponent’s Characters are offered (my own cost-1 Character is not)', () => {
    const g = trig({ characters: [VAN.sunny] });
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g)).not.toContain(VAN.sunny);
  });

  it('"up to 1": choosing no Character still adds Jinbe to my hand', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.jinbe]);
  });

  it('with no eligible opposing Character Jinbe is still added to my hand', () => {
    const g = trig({}, { characters: [VAN.kingdew] });
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.jinbe]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('not activating: Jinbe is added to hand as a damaged Life card and nothing is returned', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.jinbe]);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('DON!! given to the returned Character return to the opponent’s cost area rested', () => {
    const g = trig({}, { characters: [{ card: VAN.sai, don: 2 }] });
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(donOf(g, 'p2')).toMatchObject({ given: 0 });
    expect(donOf(g, 'p2').rested).toBeGreaterThanOrEqual(2);
  });

  it('after resolving, the game returns to the attacker’s Main Phase', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(decision(g)).toMatchObject({ kind: 'main', player: 'p2' });
  });
});
