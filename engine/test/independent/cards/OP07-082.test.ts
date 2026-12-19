/**
 * OP07-082 Captain John (Character, Black, cost 2, 3000, Counter 1000, types Thriller Bark Pirates /
 * Former Rocks Pirates).
 *
 * Card text: "[On Play] Trash 2 cards from the top of your deck and give up to 1 of your opponent's
 * Characters −1 cost during this turn."
 *
 * Rules: both parts are mandatory ("and"); the trash happens regardless of whether a target is
 * chosen. A cost reduction lasts until the end of the turn.
 */
import { describe, expect, it } from 'vitest';
import { endTurn, play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  myTurn,
  offered,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(G3.luffy, BLUE, {
      hand: [C.john],
      costArea: { active: 2, rested: 0 },
      deck: [VAN.thatch, VAN.kingdew, VAN.marco, ...Array.from({ length: 10 }, () => BLUE)],
      ...p1,
    }),
    side(G3.luffy, RED, { characters: [VAN.marco, VAN.sai] }),
  );
}

describe('OP07-082 Captain John: [On Play] trash 2 from the top of my deck, give an opposing Character −1 cost', () => {
  it('happy path: the top 2 cards are trashed and the chosen Character’s cost drops by 1', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.john));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.thatch, VAN.kingdew].sort());
    expect(count(g, 'p1', 'deck')).toBe(11);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(VAN.marco);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).cost).toBe(2);
  });

  it('mandatory: no "may" question is asked for the trash', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.john));
    expect(offered(g, 'p1')).toBe(false);
    expect(count(g, 'p1', 'trash')).toBe(2);
  });

  it('the trash happens even when the target is left unchosen', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.john));
    chooseNone(g);
    expect(count(g, 'p1', 'trash')).toBe(2);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).cost).toBe(3);
  });

  it('only opposing Characters are offered', () => {
    const g = game({ characters: [VAN.mohji] });
    play(g, g.find('p1', 'hand', C.john));
    expect(choiceCards(g)).toEqual([VAN.marco, VAN.sai].sort());
  });

  it('"up to 1": only the chosen Character is reduced', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.john));
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).cost).toBe(3);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).cost).toBe(1);
  });

  it('"during this turn": the cost is back to normal next turn', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.john));
    const marco = g.find('p2', 'characters', VAN.marco);
    choose(g, [marco]);
    endTurn(g);
    expect(g.card(marco).cost).toBe(3);
  });

  it('the trashed cards are the top cards, in order: the third card stays on top', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.john));
    chooseNone(g);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(VAN.marco);
  });

  it('a cost-1 Character goes to 0 (not below)', () => {
    const g = myTurn(
      side(G3.luffy, BLUE, { hand: [C.john], costArea: { active: 2, rested: 0 } }),
      side(G3.luffy, RED, { characters: [VAN.mohji] }),
    );
    play(g, g.find('p1', 'hand', C.john));
    choose(g, [g.find('p2', 'characters', VAN.mohji)]);
    expect(g.card(g.find('p2', 'characters', VAN.mohji)).cost).toBe(0);
  });
});
