/**
 * OP08-021 Carrot (Leader, Green, 5000, 5 Life, type Minks).
 *
 * Card text (cards/data):
 *   "[Activate:Main] [Once Per Turn] If you have a [Minks] type Character, rest up to 1 of your
 *    opponent's Characters with a cost of 5 or less."
 *
 * Rules: "if you have a Minks type Character" counts Characters in the Character area only (the
 * Leader is not a Character); "up to 1" (CR 8-4-4-1); a cost bound is inclusive ("5 or less").
 */
import { describe, expect, it } from 'vitest';
import { activate, canActivate, choiceCards, choose, chooseNone, kind } from './kit.ts';
import { endTurn } from '../helpers.ts';
import { myTurn, RED, SC, side } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';

const CARROT = 'OP08-021';
const GREEN = 'OP03-023';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(CARROT, GREEN, { characters: [SC.tristan], ...p1 }),
    // opposing costs: Sai 2, Kingdew 5, Thatch 6
    side(SC.luffy, RED, { characters: [SC.sai, SC.kingdew, SC.thatch], ...p2 }),
  );
}

const restedOf = (g: ReturnType<typeof game>, card: string) =>
  g.card(g.find('p2', 'characters', card)).rested;

describe('OP08-021 Carrot: [Activate: Main] [Once Per Turn] if you have a Minks Character, rest up to 1 opposing Character cost 5 or less', () => {
  it('happy path: rests a cost 2 Character', () => {
    const g = game();
    activate(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', SC.sai)]);
    expect(restedOf(g, SC.sai)).toBe(true);
  });

  it('"5 or less" is inclusive: a cost 5 Character can be chosen, a cost 6 one cannot be offered', () => {
    const g = game();
    activate(g, g.leader('p1'));
    expect(choiceCards(g)).toEqual([SC.sai, SC.kingdew].sort());
    choose(g, [g.find('p2', 'characters', SC.kingdew)]);
    expect(restedOf(g, SC.kingdew)).toBe(true);
    expect(restedOf(g, SC.thatch)).toBe(false);
  });

  it('"up to 1": only one Character is rested even when several qualify', () => {
    const g = game();
    activate(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', SC.sai)]);
    expect(restedOf(g, SC.kingdew)).toBe(false);
    expect(kind(g)).toBe('main');
  });

  it('CR 8-4-4-1: choosing none rests nothing', () => {
    const g = game();
    activate(g, g.leader('p1'));
    chooseNone(g);
    for (const c of [SC.sai, SC.kingdew, SC.thatch]) expect(restedOf(g, c)).toBe(false);
  });

  it('the condition: without a Minks Character nothing is rested', () => {
    const g = game({ characters: [SC.karoo] });
    if (canActivate(g, g.leader('p1'))) {
      activate(g, g.leader('p1'));
      if (kind(g) === 'choose' && choiceCards(g).length)
        choose(g, [g.find('p2', 'characters', SC.sai)]);
    }
    for (const c of [SC.sai, SC.kingdew, SC.thatch]) expect(restedOf(g, c)).toBe(false);
  });

  it('the Leader is a Minks type but is not a Character: it does not satisfy the condition', () => {
    const g = game({ characters: [] });
    if (canActivate(g, g.leader('p1'))) {
      activate(g, g.leader('p1'));
      if (kind(g) === 'choose' && choiceCards(g).length)
        choose(g, [g.find('p2', 'characters', SC.sai)]);
    }
    expect(restedOf(g, SC.sai)).toBe(false);
  });

  it('only the opponent’s Characters are offered, never my own Minks Character', () => {
    const g = game();
    activate(g, g.leader('p1'));
    const offered = choiceCards(g);
    expect(offered).not.toContain(SC.tristan);
    chooseNone(g);
  });

  it('[Once Per Turn]: not offered again in the same turn', () => {
    const g = game();
    activate(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', SC.sai)]);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('[Once Per Turn] resets next turn', () => {
    const g = game();
    activate(g, g.leader('p1'));
    chooseNone(g);
    endTurn(g);
    endTurn(g);
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });
});
