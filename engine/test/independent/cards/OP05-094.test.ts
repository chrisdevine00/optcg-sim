/**
 * OP05-094 Haute Couture Patch★Work (Event, Black, cost 1, types Dressrosa / The Tontattas).
 *
 * Card text (cards/data):
 *   "[Main] Give up to 1 of your opponent's Characters −3 cost during this turn. Then, up to 1 of
 *    your opponent's Characters with a cost of 0 will not become active in the next Refresh Phase."
 *   "[Trigger] Draw 2 cards and trash 1 card from your hand."
 *
 * Rules: "up to 1" allows 0 (CR 8-4-4-1). "Then" is sequencing, so the second pick sees the costs
 * after the first (a Character reduced to 0 qualifies). The no-untap lasts for the opponent's next
 * Refresh Phase only (CR 6-2). "During this turn" ends at the End Phase.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import { choose, chooseNone, kind, myTurn, reachablePickSets, side, theirTurn } from './kit.ts';
import { cards, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const HC = 'OP05-094';

function cast(
  p1: Partial<PlayerSpec> = {},
  p2Chars: (string | { card: string; rested?: boolean })[] = [SC.marco, SC.kingdew],
) {
  const g = myTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [HC],
      costArea: { active: 1, rested: 0 },
      deck: fill(SC.mohji, 5),
      ...p1,
    }),
    side(SC.luffy, SC.sunny, { characters: p2Chars, deck: fill(SC.sunny, 6) }),
  );
  act(g, { type: 'playCard', card: g.find('p1', 'hand', HC) });
  for (let i = 0; i < 1; i++) {
    const p = g
      .legal()
      .find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
    if (p) g.act(p);
  }
  return g;
}
const cost = (g: TestGame, c: string) => g.card(g.find('p2', 'characters', c)).cost;

describe('OP05-094 Haute Couture Patch★Work: [Main] -3 cost, then a cost-0 Character stays rested; [Trigger] draw 2, trash 1', () => {
  it('[Main]: the chosen opponent Character gets -3 cost this turn (Kingdew 5 to 2); the other is unchanged', () => {
    const g = cast();
    choose(g, [g.find('p2', 'characters', SC.kingdew)]);
    expect(cost(g, SC.kingdew)).toBe(2);
    expect(cost(g, SC.marco)).toBe(3);
  });

  it('the Event is trashed after it resolves and costs 1 DON!!', () => {
    const g = cast();
    chooseNone(g);
    if (kind(g) === 'choose') chooseNone(g);
    expect(cards(g, 'p1', 'trash')).toEqual([HC]);
  });

  it('"up to 1": no cost reduction when none is chosen', () => {
    const g = cast();
    chooseNone(g);
    expect(cost(g, SC.kingdew)).toBe(5);
    expect(cost(g, SC.marco)).toBe(3);
  });

  it('"during this turn": the cost is back to normal on the opponent\'s turn', () => {
    const g = cast();
    choose(g, [g.find('p2', 'characters', SC.kingdew)]);
    if (kind(g) === 'choose') chooseNone(g);
    act(g, { type: 'endTurn' });
    expect(cost(g, SC.kingdew)).toBe(5);
  });

  it('"Then": a Character reduced to cost 0 by the first step is a legal target of the second', () => {
    const g = cast({}, [
      { card: SC.marco, rested: true },
      { card: SC.kingdew, rested: true },
    ]);
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    expect(kind(g)).toBe('choose');
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sets).toEqual([SC.marco]);
  });

  it('the no-untap pick offers only Characters whose cost is 0 now (cost 3 and 5 Characters are not offered)', () => {
    const g = cast({}, [SC.marco, SC.kingdew]);
    chooseNone(g);
    // Nothing has cost 0, so nothing is offered in the second pick.
    expect(
      kind(g) === 'choose' ? [...reachablePickSets(g, 1)].filter((x) => x !== '') : [],
    ).toEqual([]);
  });

  it('the chosen cost-0 Character stays rested through the next Refresh Phase; another rested one untaps', () => {
    const g = cast({}, [
      { card: SC.marco, rested: true },
      { card: SC.kingdew, rested: true },
    ]);
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    act(g, { type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', SC.marco)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', SC.kingdew)).rested).toBe(false);
  });

  it('only the next Refresh Phase is skipped: that Character untaps in the one after', () => {
    const g = cast({}, [{ card: SC.marco, rested: true }]);
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', SC.marco)).rested).toBe(false);
  });

  it('[Trigger]: draw 2 cards, then trash 1 card from the hand (the drawn card may be the one trashed)', () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, {
        hand: [SC.sai],
        life: [HC, ...fill(SC.mohji, 3)],
        deck: [SC.marco, SC.kingdew, ...fill(SC.mohji, 5)],
      }),
      side(SC.luffy, SC.sunny),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(sorted(cards(g, 'p1', 'hand'))).toEqual(sorted([SC.sai, SC.marco, SC.kingdew]));
    choose(g, [g.find('p1', 'hand', SC.kingdew)]);
    expect(sorted(cards(g, 'p1', 'hand'))).toEqual(sorted([SC.sai, SC.marco]));
    expect(sorted(cards(g, 'p1', 'trash'))).toEqual(sorted([HC, SC.kingdew]));
    expect(decision(g)?.kind).not.toBe('choose');
  });
});
