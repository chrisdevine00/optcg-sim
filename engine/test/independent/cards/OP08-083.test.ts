/**
 * OP08-083 Sheepshead (Character, Black, cost 2, 3000, Counter +1000, Slash, Animal Kingdom Pirates / SMILE).
 *
 * Card text: "[DON!! x1] [Your Turn] Give all of your opponent's Characters −1 cost."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, endTurn } from '../helpers.ts';
import { LEAD, myTurn, RED, side, theirTurn } from './kit.ts';
import { LD, NO } from './helpers-op08-ind-g3.ts';

const SHEEP = 'OP08-083';

function game(p1Chars: PlayerSpec['characters'], p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(LD.blackLuffy, NO.sterry2, { characters: p1Chars, costArea: { active: 2, rested: 0 } }),
    side(LEAD.luffy, RED, { characters: [NO.sai2, NO.hajrudin4, NO.mohji1], ...p2 }),
  );
}
const cost = (g: ReturnType<typeof game>, card: string) =>
  g.card(g.find('p2', 'characters', card)).cost;

describe('OP08-083 Sheepshead: [DON!! x1] [Your Turn] all opposing Characters −1 cost', () => {
  it('with 1 DON!! given on your turn: every opposing Character has −1 cost', () => {
    const g = game([{ card: SHEEP, don: 1 }]);
    expect(cost(g, NO.sai2)).toBe(1);
    expect(cost(g, NO.hajrudin4)).toBe(3);
    expect(cost(g, NO.mohji1)).toBe(0);
  });

  it('without a DON!! attached there is no effect', () => {
    const g = game([SHEEP]);
    expect(cost(g, NO.sai2)).toBe(2);
    expect(cost(g, NO.hajrudin4)).toBe(4);
  });

  it('giving it a DON!! turns the effect on (during the Main Phase)', () => {
    const g = game([SHEEP]);
    act(g, { type: 'giveDon', target: g.find('p1', 'characters', SHEEP) });
    expect(cost(g, NO.hajrudin4)).toBe(3);
  });

  it('[DON!! x1] means 1 or more: 2 DON!! given still gives only −1', () => {
    const g = game([{ card: SHEEP, don: 2 }]);
    expect(cost(g, NO.hajrudin4)).toBe(3);
  });

  it('[Your Turn]: on the opponent’s turn the Characters of the opponent are back to normal', () => {
    const g = game([{ card: SHEEP, don: 1 }]);
    endTurn(g);
    expect(cost(g, NO.hajrudin4)).toBe(4);
    expect(cost(g, NO.sai2)).toBe(2);
  });

  it('on the opponent’s turn with the card as the opponent’s: Sheepshead of the other player does not lower your cost', () => {
    const g = theirTurn(
      side(LD.blackLuffy, NO.sterry2, { characters: [NO.sai2] }),
      side(LEAD.luffy, RED, { characters: [{ card: SHEEP, don: 1 }] }),
    );
    expect(g.card(g.find('p1', 'characters', NO.sai2)).cost).toBe(1);
  });

  it('it only affects the opponent’s Characters: your own are unchanged, including Sheepshead', () => {
    const g = game([{ card: SHEEP, don: 1 }, NO.hajrudin4]);
    expect(g.card(g.find('p1', 'characters', NO.hajrudin4)).cost).toBe(4);
    expect(g.card(g.find('p1', 'characters', SHEEP)).cost).toBe(2);
  });

  it('a cost cannot read below 0: a cost-1 Character reads 0, not −1', () => {
    const g = game([{ card: SHEEP, don: 1 }]);
    expect(cost(g, NO.mohji1)).toBe(0);
  });

  it('it also affects Characters played later in the turn', () => {
    const g = myTurn(
      side(LD.blackLuffy, NO.sterry2, { characters: [{ card: SHEEP, don: 1 }] }),
      side(LEAD.luffy, RED, { characters: [NO.sai2] }),
    );
    expect(g.card(g.find('p2', 'characters', NO.sai2)).cost).toBe(1);
  });
});
