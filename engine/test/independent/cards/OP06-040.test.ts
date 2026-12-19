/**
 * OP06-040 Shark Arrows (Event, Green, cost 2, types Fish-Man / New Fish-Man Pirates).
 *
 * Card text: "[Main] K.O. up to 2 of your opponent's rested Characters with a cost of 3 or less."
 * "[Trigger] Activate this card's [Main] effect."
 *
 * Rules: "up to 2" (CR 8-4-4-1); rested Characters only; cost 3 or less is inclusive; an Event
 * goes to the trash after it resolves.
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import { canFinish, choiceCards, choose, chooseNone } from './kit.ts';
import {
  attackLeader,
  charsOf,
  endCounter,
  myTurn,
  SC,
  side,
  theirTurn,
  trashOf,
} from './helpers-op06-ind-g2.ts';
import type { CardPlacement, PlayerSpec } from '@optcg/engine';

const EV = 'OP06-040';
const R = (card: string): CardPlacement => ({ card, rested: true });

function game(p2: (string | CardPlacement)[], p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, { hand: [EV], costArea: { active: 2, rested: 0 }, ...p1 }),
    side(SC.croc, SC.c1, { characters: p2 }),
  );
  play(g, g.find('p1', 'hand', EV));
  return g;
}

describe('OP06-040 Shark Arrows: [Main] K.O. up to 2 rested opposing Characters with cost 3 or less', () => {
  it('happy path: K.O.s two rested cost-3-or-less Characters', () => {
    const g = game([R(SC.c3), R(SC.c2), R(SC.c1)]);
    choose(g, [g.find('p2', 'characters', SC.c3), g.find('p2', 'characters', SC.c2)]);
    expect(charsOf(g, 'p2')).toEqual([SC.c1]);
    expect(trashOf(g, 'p2').sort()).toEqual([SC.c2, SC.c3].sort());
  });

  it('"up to 2": never more than two even with three qualifying', () => {
    const g = game([R(SC.c3), R(SC.c2), R(SC.c1)]);
    expect(canFinish(g)).toBe(true);
    choose(g, [g.find('p2', 'characters', SC.c3), g.find('p2', 'characters', SC.c2)]);
    expect(charsOf(g, 'p2')).toHaveLength(1);
  });

  it('can K.O. just 1', () => {
    const g = game([R(SC.c3), R(SC.c2)]);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(charsOf(g, 'p2')).toEqual([SC.c2]);
  });

  it('can choose none', () => {
    const g = game([R(SC.c3)]);
    chooseNone(g);
    expect(charsOf(g, 'p2')).toEqual([SC.c3]);
  });

  it('a rested cost-4 Character is not offered', () => {
    const g = game([R(SC.c4), R(SC.c3)]);
    expect(choiceCards(g)).toEqual([SC.c3]);
    chooseNone(g);
  });

  it('active Characters are not offered', () => {
    const g = game([SC.c2, SC.c1, R(SC.c3)]);
    expect(choiceCards(g)).toEqual([SC.c3]);
    chooseNone(g);
  });

  it('cost 2: not playable with only 1 active DON!!', () => {
    const g = myTurn(
      side(SC.luffy, SC.sunny, { hand: [EV], costArea: { active: 1, rested: 1 } }),
      side(SC.croc, SC.c1, { characters: [R(SC.c3)] }),
    );
    expect(
      g.legal().some((a) => a.type === 'playCard' && a.card === g.find('p1', 'hand', EV)),
    ).toBe(false);
  });

  it('the Event is in the trash after resolving', () => {
    const g = game([R(SC.c3)]);
    chooseNone(g);
    expect(trashOf(g)).toEqual([EV]);
  });

  it('[Trigger]: activates the [Main] effect when the Life card is taken', () => {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { life: [EV, SC.sunny, SC.sunny, SC.sunny] }),
      side(SC.croc, SC.c1, { characters: [SC.c4, R(SC.c3), R(SC.c2)] }),
    );
    attackLeader(g, g.find('p2', 'characters', SC.c4));
    endCounter(g);
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', SC.c3), g.find('p2', 'characters', SC.c2)]);
    expect(charsOf(g, 'p2')).toEqual([SC.c4]);
  });
});
