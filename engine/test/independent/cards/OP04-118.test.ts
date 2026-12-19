/**
 * OP04-118 Nefeltari Vivi (Character, Red, cost 7, 4000, Counter +1000, {Alabasta}).
 * "All of your red Characters with a cost of 3 or more other than this Character gain [Rush]."
 * Q&A (QA-OP04): "base cost" is the cost value written on the card (the printed cost).
 * Scenery: OP01-023 Marco (Red, cost 3), OP01-012 Sai (Red, cost 2), OP01-018 Hajrudin (Red,
 * cost 4), ST03-002 Edward Weevil (Blue, cost 3), OP02-020 LittleOars Jr. (Red, cost 7).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { canAttackAny, fresh, myTurn, SC, side, theirTurn, rested } from './helpers-op04-ind-g1.ts';

const VIVI = 'OP04-118';
const WEEVIL = 'ST03-002';

function game(p1chars: PlayerSpec['characters']) {
  return myTurn(side(SC.luffy, SC.c1, { characters: p1chars }), side(SC.croc, SC.mohji));
}
const canGo = (g: ReturnType<typeof game>, card: string, nth = 0) =>
  canAttackAny(g, g.find('p1', 'characters', card, nth));

describe('OP04-118 Vivi: other red Characters with cost 3 or more gain [Rush]', () => {
  it('happy path: a red cost-3 Character played this turn can attack', () => {
    const g = game([VIVI, fresh(SC.c3)]);
    expect(canGo(g, SC.c3)).toBe(true);
    expect(g.card(g.find('p1', 'characters', SC.c3)).keywords).toContain('Rush');
  });

  it('control: without Vivi the same Character cannot attack the turn it is played', () => {
    const g = game([fresh(SC.c3)]);
    expect(canGo(g, SC.c3)).toBe(false);
  });

  it('boundary: a red cost-2 Character does not gain [Rush]', () => {
    const g = game([VIVI, fresh(SC.c2)]);
    expect(canGo(g, SC.c2)).toBe(false);
  });

  it('a higher cost works too (cost 4 and cost 7)', () => {
    const g = game([VIVI, fresh(SC.c4), fresh(SC.c7)]);
    expect(canGo(g, SC.c4)).toBe(true);
    expect(canGo(g, SC.c7)).toBe(true);
  });

  it('a non-red Character with cost 3 does not gain [Rush]', () => {
    const g = game([VIVI, fresh(WEEVIL)]);
    expect(canGo(g, WEEVIL)).toBe(false);
  });

  it('Vivi herself is excluded: played this turn she cannot attack', () => {
    const g = game([fresh(VIVI)]);
    expect(canGo(g, VIVI)).toBe(false);
  });

  it('two Vivi: each is red with cost 7, so each grants the other [Rush]', () => {
    const g = game([fresh(VIVI), fresh(VIVI)]);
    expect(canGo(g, VIVI, 0)).toBe(true);
    expect(canGo(g, VIVI, 1)).toBe(true);
  });

  it('the opponent’s red Characters do not gain [Rush] from my Vivi', () => {
    const g = theirTurn(
      side(SC.luffy, SC.c1, { characters: [VIVI] }),
      side(SC.croc, SC.mohji, { characters: [fresh(SC.c3)] }),
    );
    expect(canAttackAny(g, g.find('p2', 'characters', SC.c3))).toBe(false);
  });

  it('a rested Character cannot attack even with [Rush]', () => {
    const g = game([VIVI, rested(SC.c3)]);
    expect(canGo(g, SC.c3)).toBe(false); // rested Characters cannot attack
  });
});
