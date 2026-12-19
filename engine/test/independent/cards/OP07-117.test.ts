/**
 * OP07-117 Egghead (Stage, Yellow, cost 2, type Egghead).
 *
 * Card text (cards/data):
 *   "[End of Your Turn] If you have 3 or less Life cards, set up to 1 [Egghead] type Character with a
 *    cost of 5 or less as active."
 *   "[Trigger] Play this card."
 *
 * Rules: [End of Your Turn] fires only on the owner's turn end (CR 10-2-?); the Life condition is
 * read when it activates; "up to 1" allows 0 (CR 8-4-4-1). A Stage played by a [Trigger] enters the
 * Stage area (replacing any other Stage, CR 3-8-?). Scenery: ST29-005 Jinbe (cost 6, 5000, {Egghead},
 * no text).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, endTurn, fill, passBlock } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  reachablePickSets,
  LEAD,
  myTurn,
  RED,
  settleYes,
  side,
  theirTurn,
  VAN,
} from './kit.ts';
import { C, LD } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const BIG_EGG = 'ST29-005';

function game(life: number, p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(LD.vegapunk, VAN.mohji, {
      life: fill(VAN.mohji, life),
      stage: C.egghead,
      characters: [
        { card: C.franky, rested: true },
        { card: VAN.marco, rested: true },
        { card: C.zoro, rested: true },
        { card: BIG_EGG, rested: true },
      ],
      ...p1,
    }),
    side(LEAD.luffy, RED),
  );
}

describe('OP07-117 Egghead: [End of Your Turn] with 3 or less Life, set an {Egghead} Character (cost 5 or less) active', () => {
  it('happy path (3 Life): the chosen rested {Egghead} Character becomes active', () => {
    const g = game(3);
    endTurn(g);
    choose(g, [g.find('p1', 'characters', C.franky)]);
    expect(g.card(g.find('p1', 'characters', C.franky)).rested).toBe(false);
  });

  it('only {Egghead} Characters with cost 5 or less are offered (not a cost-6 Egghead, not a non-Egghead)', () => {
    const g = game(3);
    endTurn(g);
    const sets = [...reachablePickSets(g)].filter((x) => x !== '');
    expect(sets.sort()).toEqual([C.franky, C.zoro].sort());
  });

  it('other rested Characters stay rested ("up to 1")', () => {
    const g = game(3);
    endTurn(g);
    choose(g, [g.find('p1', 'characters', C.franky)]);
    expect(g.card(g.find('p1', 'characters', C.zoro)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', BIG_EGG)).rested).toBe(true);
  });

  it('0 Life also meets "3 or less"', () => {
    const g = game(0);
    endTurn(g);
    expect(choiceCards(g).length).toBeGreaterThan(0);
  });

  it('4 Life: the condition fails and nothing is set active', () => {
    const g = game(4);
    endTurn(g);
    expect(g.card(g.find('p1', 'characters', C.franky)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', C.zoro)).rested).toBe(true);
  });

  it('"up to 1": choosing none leaves everything rested', () => {
    const g = game(3);
    endTurn(g);
    chooseNone(g);
    expect(g.card(g.find('p1', 'characters', C.franky)).rested).toBe(true);
  });

  it('it only works at the end of its owner’s turn: the opponent’s turn end does nothing', () => {
    const g = theirTurn(
      side(LD.vegapunk, VAN.mohji, {
        life: fill(VAN.mohji, 3),
        stage: C.egghead,
        characters: [{ card: C.franky, rested: true }],
      }),
      side(LEAD.luffy, RED),
    );
    endTurn(g);
    // p1's own Refresh Phase makes Franky active anyway; what matters is that no prompt came up.
    expect(decision(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });
});

describe('OP07-117 Egghead: [Trigger] play this card', () => {
  it('activating the Trigger plays the Stage', () => {
    const g = theirTurn(
      side(LD.vegapunk, VAN.mohji, { life: [C.egghead, ...fill(VAN.mohji, 2)] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([C.egghead]);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('no Leader condition: a non-Egghead Leader plays it too', () => {
    const g = theirTurn(
      side(LD.lucci, VAN.mohji, { life: [C.egghead, ...fill(VAN.mohji, 2)] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([C.egghead]);
  });
});
