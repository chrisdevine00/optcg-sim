/**
 * OP07-044 Dracule Mihawk (Character, Blue, cost 8, 10000, type Seven Warlords).
 *
 * Card text: "[On Play] Draw 1 card."
 *
 * Rules: [On Play] triggers when the card is played (CR 10-1-2); the effect is mandatory (no "may").
 * Cost 8 is paid by resting 8 active DON!! (CR 3-7-1).
 */
import { describe, expect, it } from 'vitest';
import { decision, isLegal, play } from '../helpers.ts';
import { BLUE, count, myTurn, offered, RED, side, sortedIds, VAN } from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(G3.warlordLeader, BLUE, {
      hand: [C.mihawk],
      costArea: { active: 8, rested: 0 },
      deck: [VAN.marco, VAN.sai, VAN.thatch, ...Array.from({ length: 12 }, () => BLUE)],
      ...p1,
    }),
    side(G3.luffy, RED),
  );
}

describe('OP07-044 Dracule Mihawk: [On Play] draw 1', () => {
  it('happy path: playing Mihawk draws the top card of the deck', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.mihawk));
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco]);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('exactly one card is drawn, not more', () => {
    const g = game({ hand: [C.mihawk, VAN.komachiyo] });
    play(g, g.find('p1', 'hand', C.mihawk));
    expect(count(g, 'p1', 'hand')).toBe(2);
  });

  it('mandatory: no question is asked', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.mihawk));
    expect(offered(g, 'p1')).toBe(false);
    expect(decision(g)?.kind).toBe('main');
  });

  it('Mihawk enters active with 10000 power and 8 DON!! are rested', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.mihawk));
    const m = g.find('p1', 'characters', C.mihawk);
    expect(g.power(m)).toBe(10000);
    expect(g.card(m).rested).toBe(false);
  });

  it('cost 8: with only 7 active DON!! it cannot be played, so nothing is drawn', () => {
    const g = game({ costArea: { active: 7, rested: 1 } });
    expect(isLegal(g, { type: 'playCard', card: g.find('p1', 'hand', C.mihawk) })).toBe(false);
    expect(count(g, 'p1', 'hand')).toBe(1);
  });
});
