/**
 * OP05-097 Mary Geoise (Stage, Black, cost 1, type Mary Geoise).
 *
 * Card text (cards/data):
 *   "[Your Turn] The cost of playing [Celestial Dragons] type Character cards with a cost of 2 or
 *    more from your hand will be reduced by 1."
 *
 * Rules: reduces the DON!! paid for {Celestial Dragons} Characters in hand whose printed cost is 2
 * or more, on the Stage controller's turn only. Cost-1 Characters and other types are not reduced.
 */
import { describe, expect, it } from 'vitest';
import { act, fill, isLegal } from '../helpers.ts';
import { myTurn, side, theirTurn } from './kit.ts';
import { cards, don, SC } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const MG = 'OP05-097';
const WARCURY = 'OP13-089'; // Celestial Dragons, cost 4, 5000, passive text only

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.crocodile, SC.mohji, {
      stage: MG,
      deck: fill(SC.mohji, 5),
      costArea: { active: 1, rested: 0 },
      ...p1,
    }),
    side(SC.luffy, SC.sunny),
  );
}
const playable = (g: ReturnType<typeof game>, c: string) =>
  isLegal(g, { type: 'playCard', card: g.find('p1', 'hand', c) });

describe('OP05-097 Mary Geoise: [Your Turn] {Celestial Dragons} Characters with cost 2+ cost 1 less to play', () => {
  it('a cost-2 {Celestial Dragons} Character (Jalmac) is playable with 1 active DON!!', () => {
    const g = game({ hand: [SC.jalmac] });
    expect(playable(g, SC.jalmac)).toBe(true);
  });

  it('playing it spends exactly 1 DON!! (cost 2 minus 1)', () => {
    const g = game({ hand: [SC.jalmac] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', SC.jalmac) });
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 1 });
    expect(cards(g, 'p1', 'characters')).toEqual([SC.jalmac]);
  });

  it('a cost-4 {Celestial Dragons} Character is reduced to 3: playable with 3 DON!!, not with 2', () => {
    const g3 = game({ hand: [WARCURY], costArea: { active: 3, rested: 0 } });
    expect(playable(g3, WARCURY)).toBe(true);
    const g2 = game({ hand: [WARCURY], costArea: { active: 2, rested: 0 } });
    expect(playable(g2, WARCURY)).toBe(false);
  });

  it('a cost-5 Mjosgard (OP05-089) is reduced to 4', () => {
    const g = game({ hand: ['OP05-089'], costArea: { active: 4, rested: 0 } });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', 'OP05-089') });
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 4 });
  });

  it('a cost-1 {Celestial Dragons} Character is not reduced (it still costs 1, never 0)', () => {
    const g = game({ hand: [SC.homing], costArea: { active: 0, rested: 0 } });
    expect(playable(g, SC.homing)).toBe(false);
    const g1 = game({ hand: [SC.homing] });
    act(g1, { type: 'playCard', card: g1.find('p1', 'hand', SC.homing) });
    expect(don(g1, 'p1')).toMatchObject({ active: 0, rested: 1 });
  });

  it('a cost-2 Character of another type is not reduced (Sai needs 2 DON!!)', () => {
    const g = game({ hand: [SC.doberman] });
    expect(playable(g, SC.doberman)).toBe(false);
  });

  it('the reduction does not apply to non-Character {Celestial Dragons} cards (the cost-3 Event)', () => {
    const g = game({ hand: ['OP05-096'], costArea: { active: 2, rested: 0 } });
    expect(playable(g, 'OP05-096')).toBe(false);
  });

  it("[Your Turn]: on the opponent's turn the hand card shows no reduced cost", () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, { stage: MG, hand: [SC.jalmac], deck: fill(SC.mohji, 5) }),
      side(SC.luffy, SC.sunny, { deck: fill(SC.sunny, 5) }),
    );
    const c = g.card(g.find('p1', 'hand', SC.jalmac));
    expect(c.playCost === undefined || c.playCost === 2).toBe(true);
  });

  it('without Mary Geoise the cost-2 Character needs 2 DON!!', () => {
    const g = myTurn(
      side(SC.crocodile, SC.mohji, {
        hand: [SC.jalmac],
        deck: fill(SC.mohji, 5),
        costArea: { active: 1, rested: 0 },
      }),
      side(SC.luffy, SC.sunny),
    );
    expect(playable(g, SC.jalmac)).toBe(false);
  });
});
