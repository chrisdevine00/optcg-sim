/**
 * OP06-041 The Ark Noah (Stage, Green, cost 6, type Fish-Man Island).
 *
 * Card text: "[On Play] Rest all of your opponent's Characters." "[Trigger] Play this card."
 *
 * Rules: "all" means every opposing Character, no choice; rested ones stay rested; the Leader and
 * DON!! are not Characters; a [Trigger] "Play this card" puts the Stage onto the field for free
 * (CR 10-2-3).
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import { kind } from './kit.ts';
import { attackLeader, endCounter, myTurn, SC, side, theirTurn } from './helpers-op06-ind-g2.ts';
import { queries } from '@optcg/engine';
import type { CardPlacement, PlayerSpec } from '@optcg/engine';

const ARK = 'OP06-041';
const R = (card: string): CardPlacement => ({ card, rested: true });

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}, active = 6) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, { hand: [ARK], costArea: { active, rested: 0 }, ...p1 }),
    side(SC.croc, SC.c1, { characters: [SC.c1, SC.c4, R(SC.c5), SC.c7], ...p2 }),
  );
  return g;
}

describe('OP06-041 The Ark Noah: [On Play] rest all opposing Characters; [Trigger] play this card', () => {
  it('rests every opposing Character with no choice', () => {
    const g = game();
    play(g, g.find('p1', 'hand', ARK));
    expect(kind(g)).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(4);
    expect(g.zone('p2', 'characters').every((c) => c.rested)).toBe(true);
  });

  it('the Stage is on the field', () => {
    const g = game();
    play(g, g.find('p1', 'hand', ARK));
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([ARK]);
  });

  it('already-rested Characters stay rested', () => {
    const g = game({}, { characters: [R(SC.c5)] });
    play(g, g.find('p1', 'hand', ARK));
    expect(g.zone('p2', 'characters')[0]!.rested).toBe(true);
  });

  it('the opposing Leader is not rested', () => {
    const g = game();
    play(g, g.find('p1', 'hand', ARK));
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });

  it("the opponent's DON!! cards are not rested", () => {
    const g = game({}, { costArea: { active: 3, rested: 0 } });
    play(g, g.find('p1', 'hand', ARK));
    expect(queries.don(g.state, 'p2').active).toBe(3);
  });

  it('own Characters are not rested', () => {
    const g = game({ characters: [SC.c3] });
    play(g, g.find('p1', 'hand', ARK));
    expect(g.zone('p1', 'characters')[0]!.rested).toBe(false);
  });

  it('with no opposing Characters it plays without a prompt', () => {
    const g = game({}, { characters: [] });
    play(g, g.find('p1', 'hand', ARK));
    expect(kind(g)).toBe('main');
    expect(g.zone('p1', 'stage')).toHaveLength(1);
  });

  it('costs 6: not playable with 5 active DON!!', () => {
    const g = game({}, {}, 5);
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
  });

  it('[Trigger]: plays the Stage for free and rests all opposing Characters', () => {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { life: [ARK, SC.sunny, SC.sunny, SC.sunny] }),
      side(SC.croc, SC.c1, { characters: [SC.c4, SC.c2] }),
    );
    attackLeader(g, g.find('p2', 'characters', SC.c4));
    endCounter(g);
    act(g, { type: 'trigger', activate: true });
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([ARK]);
    expect(g.zone('p2', 'characters').every((c) => c.rested)).toBe(true);
  });
});
