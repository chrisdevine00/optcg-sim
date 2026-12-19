/**
 * OP04-039 Rebecca (Leader, Blue/Black, 5000, 5 Life, {Dressrosa}).
 * "This Leader cannot attack. [Activate:Main] [Once Per Turn] (1) (You may rest the specified
 * number of DON!! cards in your cost area.): If you have 6 or less cards in your hand, look at 2
 * cards from the top of your deck; reveal up to 1 [Dressrosa] type card and add it to your hand.
 * Then, trash the rest."
 * Scenery: OP10-054 Blue Gilly and EB03-030 Viola are {Dressrosa} Characters with no effect;
 * P-015 Sunny-Kun and OP01-012 Sai are not {Dressrosa}.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  activate,
  canActivate,
  canAttackAny,
  choose,
  chooseNone,
  choices,
  count,
  deckOf,
  don,
  hand,
  kind,
  myTurn,
  SC,
  side,
  times,
  trash,
  decision,
} from './helpers-op04-ind-g1.ts';

const REBECCA = 'OP04-039';
const GILLY = 'OP10-054';
const VIOLA = 'EB03-030';
const NOT1 = SC.c1;
const NOT2 = SC.c2;

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(REBECCA, SC.c1, {
      hand: times(2, SC.gordon),
      deck: [NOT1, GILLY, NOT2, SC.c3, SC.c4, SC.c5],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.mohji),
  );
}

describe('OP04-039 Rebecca: cannot attack; look at 2, add up to 1 {Dressrosa}, trash the rest', () => {
  it('this Leader cannot attack', () => {
    const g = game();
    expect(canAttackAny(g, g.leader('p1'))).toBe(false);
  });

  it('happy path: a {Dressrosa} among the top 2 is added to hand and the other card is trashed', () => {
    const g = game();
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'deck', GILLY)]);
    expect(hand(g, 'p1')).toEqual([GILLY, SC.gordon, SC.gordon].sort());
    expect(trash(g, 'p1')).toEqual([NOT1]);
    expect(deckOf(g, 'p1')).toEqual([NOT2, SC.c3, SC.c4, SC.c5]);
    expect(don(g, 'p1').rested).toBe(1);
    expect(kind(g)).toBe('main');
  });

  it('only {Dressrosa} cards are offered; the non-{Dressrosa} look-at card is not', () => {
    const g = game();
    activate(g, g.leader('p1'));
    expect(choices(g).map((i) => g.card(i).card)).toEqual([GILLY]);
    chooseNone(g);
  });

  it('"up to 1": choosing nothing trashes both looked-at cards', () => {
    const g = game();
    activate(g, g.leader('p1'));
    chooseNone(g);
    expect(hand(g, 'p1')).toEqual([SC.gordon, SC.gordon]);
    expect(trash(g, 'p1').sort()).toEqual([NOT1, GILLY].sort());
    expect(deckOf(g, 'p1')).toEqual([NOT2, SC.c3, SC.c4, SC.c5]);
  });

  it('no {Dressrosa} among the 2: both are trashed and nothing is added', () => {
    const g = game({ deck: [NOT1, NOT2, GILLY, SC.c3] });
    activate(g, g.leader('p1'));
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g, 'p1')).toEqual([SC.gordon, SC.gordon]);
    expect(trash(g, 'p1').sort()).toEqual([NOT1, NOT2].sort());
    expect(deckOf(g, 'p1')[0]).toBe(GILLY); // the 3rd card was never looked at
  });

  it('two {Dressrosa} cards: only one may be added, the other is trashed', () => {
    const g = game({ deck: [GILLY, VIOLA, SC.c3, SC.c4] });
    activate(g, g.leader('p1'));
    expect(choices(g)).toHaveLength(2);
    choose(g, [g.find('p1', 'deck', VIOLA)]);
    expect(hand(g, 'p1')).toContain(VIOLA);
    expect(hand(g, 'p1')).not.toContain(GILLY);
    expect(trash(g, 'p1')).toEqual([GILLY]);
    expect(count(g, 'p1', 'hand')).toBe(3);
  });

  it('the condition counts the hand: with exactly 6 cards in hand the effect works', () => {
    const g = game({ hand: times(6, SC.gordon) });
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'deck', GILLY)]);
    expect(count(g, 'p1', 'hand')).toBe(7);
  });

  it('with 7 cards in hand the effect does nothing: no card is added or trashed', () => {
    const g = game({ hand: times(7, SC.gordon) });
    if (canActivate(g, g.leader('p1'))) {
      activate(g, g.leader('p1'));
      // the "if" failed: nothing to look at
      expect(decision(g)?.kind).toBe('main');
    }
    expect(count(g, 'p1', 'hand')).toBe(7);
    expect(trash(g, 'p1')).toEqual([]);
    expect(deckOf(g, 'p1')[0]).toBe(NOT1);
  });

  it('[Once Per Turn]: it is not offered a second time', () => {
    const g = game();
    activate(g, g.leader('p1'));
    chooseNone(g);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('cost (1): with no active DON!! it cannot be activated', () => {
    const g = game({ costArea: { active: 0, rested: 3 } });
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });
});
