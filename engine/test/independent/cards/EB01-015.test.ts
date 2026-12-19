/**
 * EB01-015 Scratchmen Apoo (Character, Green, cost 1, 1000, Counter +2000, {On-Air Pirates}/{Supernovas}).
 *
 * Card text (cards/data):
 *   "[On Play] Rest up to 1 of your opponent's Characters with a cost of 2 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  C,
  choiceCards,
  choose,
  chooseNone,
  kind,
  LD,
  myTurn,
  playFromHand,
  side,
  inst,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-015';

function play(oppChars: Array<string | { card: string; rested: boolean }>) {
  const g = myTurn(
    side(LD.kid, C.gordon, { hand: [ME], costArea: { active: 3, rested: 0 } }),
    side(LD.kaido, C.mohji, { characters: oppChars as never }),
  );
  playFromHand(g, ME);
  return g;
}

describe('EB01-015 Scratchmen Apoo', () => {
  it('rests the chosen opponent Character with cost 2 or less', () => {
    const g = play([C.c2, C.mohji]);
    expect(kind(g)).toBe('choose');
    choose(g, [inst(g, 'p2', 'characters', C.c2)]);
    expect(g.card(inst(g, 'p2', 'characters', C.c2)).rested).toBe(true);
    expect(g.card(inst(g, 'p2', 'characters', C.mohji)).rested).toBe(false);
  });

  it('cost 2 is the limit: a cost-3 Character is not offered', () => {
    const g = play([C.c2, C.c3, C.c4]);
    expect(choiceCards(g)).toEqual([C.c2]);
  });

  it('cost 1 and cost 0 are fine too', () => {
    const g = play([C.mohji, C.otama, C.c2]);
    expect(choiceCards(g)).toEqual([C.mohji, C.otama, C.c2].sort());
  });

  it("only the opponent's Characters, not their Leader and not my own Characters", () => {
    const g = play([C.c2]);
    const offered = choiceCards(g);
    expect(offered).not.toContain(LD.kaido);
    expect(offered).not.toContain(ME);
  });

  it('"up to 1": may choose nobody', () => {
    const g = play([C.c2, C.mohji]);
    chooseNone(g);
    expect(g.card(inst(g, 'p2', 'characters', C.c2)).rested).toBe(false);
  });

  it('with no Character of cost 2 or less nothing is asked and nothing is rested', () => {
    const g = play([C.c3, C.c4]);
    expect(kind(g)).toBe('main');
    expect(g.card(inst(g, 'p2', 'characters', C.c3)).rested).toBe(false);
  });

  it('with no opponent Characters nothing is asked', () => {
    const g = play([]);
    expect(kind(g)).toBe('main');
  });

  it('only one Character is rested even when several qualify', () => {
    const g = play([C.c2, C.mohji, C.gordon]);
    choose(g, [inst(g, 'p2', 'characters', C.c2)]);
    const rested = g.zone('p2', 'characters').filter((c) => c.rested);
    expect(rested).toHaveLength(1);
  });
});
