/**
 * OP07-103 Tony Tony.Chopper (Character, Yellow, cost 2, 3000, Counter +1000, types Animal /
 * Straw Hat Crew / Egghead). No effect text on the field.
 *
 * Card text (cards/data):
 *   "[Trigger] Up to 1 of your {Egghead} type Characters gains [Blocker] during this turn. Then,
 *    add this card to your hand."
 *
 * Rules: "during this turn" ends with the turn (CR 7-1-5-3 style duration); a granted [Blocker]
 * works like a printed one (CR 10-1-4-1). "Up to 1" allows 0 (CR 8-4-4-1). Only Characters, so the
 * Egghead Leader is not a target.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, decision, endTurn, fill, passBlock } from '../helpers.ts';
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

function trig(p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(LD.vegapunk, VAN.mohji, { life: [C.chopper, ...fill(VAN.mohji, 2)], ...p1 }),
    side(LEAD.luffy, RED, { characters: [VAN.sai, VAN.marco] }),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP07-103 Chopper: [Trigger] an {Egghead} Character gains [Blocker] this turn, then add to hand', () => {
  it('happy path: the chosen Egghead Character gains [Blocker]; Chopper goes to hand', () => {
    const g = trig({ characters: [C.franky] });
    const franky = g.find('p1', 'characters', C.franky);
    expect(g.card(franky).keywords).not.toContain('Blocker');
    act(g, { type: 'trigger', activate: true });
    choose(g, [franky]);
    expect(g.card(franky).keywords).toContain('Blocker');
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.chopper]);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('only {Egghead} Characters are offered (not other types, not the Egghead Leader)', () => {
    const g = trig({ characters: [C.franky, VAN.marco, C.zoro] });
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g).sort()).toEqual([C.franky, C.zoro].sort());
  });

  it('the granted [Blocker] works during the rest of the opponent’s turn', () => {
    const g = trig({ characters: [C.franky] });
    const franky = g.find('p1', 'characters', C.franky);
    act(g, { type: 'trigger', activate: true });
    choose(g, [franky]);
    expect(decision(g)).toMatchObject({ kind: 'main', player: 'p2' });
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    expect(blockers(g)).toEqual([franky]);
  });

  it('"during this turn": the [Blocker] is gone when the turn ends', () => {
    const g = trig({ characters: [C.franky] });
    const franky = g.find('p1', 'characters', C.franky);
    act(g, { type: 'trigger', activate: true });
    choose(g, [franky]);
    endTurn(g);
    expect(g.card(franky).keywords).not.toContain('Blocker');
  });

  it('"up to 1": choosing no Character still adds Chopper to hand', () => {
    const g = trig({ characters: [C.franky] });
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(g.card(g.find('p1', 'characters', C.franky)).keywords).not.toContain('Blocker');
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.chopper]);
  });

  it('with no {Egghead} Character, Chopper is still added to hand', () => {
    const g = trig({ characters: [VAN.marco] });
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.chopper]);
  });

  it('not activating: Chopper is added to hand as damage and nobody gains [Blocker]', () => {
    const g = trig({ characters: [C.franky] });
    act(g, { type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.chopper]);
    expect(g.card(g.find('p1', 'characters', C.franky)).keywords).not.toContain('Blocker');
  });

  it('the opponent’s Characters are never offered, even Egghead ones', () => {
    const g = theirTurn(
      side(LD.vegapunk, VAN.mohji, {
        life: [C.chopper, ...fill(VAN.mohji, 2)],
        characters: [C.franky],
      }),
      side(LEAD.luffy, RED, { characters: [C.zoro, VAN.sai] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g)).toEqual([C.franky]);
  });
});
