/**
 * OP06-056 Ama no Murakumo Sword (Event, Blue, cost 2, type Navy).
 *
 * Card text: "[Main] Place up to 1 of your opponent's Characters with a cost of 2 or less and up to
 * 1 of your opponent's Characters with a cost of 1 or less at the bottom of the owner's deck in
 * any order." "[Trigger] Activate this card's [Main] effect."
 *
 * Rules: two separate "up to 1" choices, so the same Character cannot fill both; the cards go to
 * the bottom of their owner's deck; Official Q&A (OP06-056): the owner of the cards decides the
 * order they are placed in, and the player who played the Event is not entitled to know it.
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import {
  attackLeader,
  charsOf,
  deckOf,
  endCounter,
  myTurn,
  orderCards,
  SC,
  side,
  theirTurn,
} from './helpers-op06-ind-g2.ts';
import type { CardPlacement, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const EV = 'OP06-056';

const OPP_DECK = [SC.c7, SC.c7];

function game(
  p2: (string | CardPlacement)[] = [SC.c2, SC.c1, SC.c3, SC.navy1],
  p1: Partial<PlayerSpec> = {},
) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, { hand: [EV], costArea: { active: 2, rested: 0 }, ...p1 }),
    side(SC.croc, SC.c1, { characters: p2, deck: OPP_DECK }),
  );
  play(g, g.find('p1', 'hand', EV));
  return g;
}

const opp = (g: TestGame, card: string) => g.find('p2', 'characters', card);

describe("OP06-056 Ama no Murakumo Sword: [Main] place up to 1 Character (cost <= 2) and up to 1 Character (cost <= 1) at the bottom of the owner's deck", () => {
  it("happy path: a cost-2 and a cost-1 Character go to the bottom of the opponent's deck", () => {
    const g = game();
    choose(g, [opp(g, SC.c2)]);
    choose(g, [opp(g, SC.c1)]);
    orderCards(g, [SC.c2, SC.c1]);
    expect(charsOf(g, 'p2')).toEqual([SC.c3, SC.navy1].sort());
    expect(deckOf(g, 'p2')).toEqual([SC.c7, SC.c7, SC.c2, SC.c1]);
  });

  it('first choice: Characters with cost 2 or less (the cost-3 one is not offered)', () => {
    const g = game();
    expect(choiceCards(g)).toEqual([SC.c1, SC.c2, SC.navy1].sort());
    chooseNone(g);
    chooseNone(g);
  });

  it('second choice: only cost 1 or less (the cost-2 Character already picked or not, it is not offered)', () => {
    const g = game();
    chooseNone(g);
    expect(choiceCards(g)).toEqual([SC.c1, SC.navy1].sort());
    chooseNone(g);
  });

  it('the same Character cannot fill both choices: a cost-1 Character picked first is not offered again', () => {
    const g = game();
    choose(g, [opp(g, SC.c1)]);
    expect(choiceCards(g)).toEqual([SC.navy1]);
    chooseNone(g);
    orderCards(g, []);
    expect(charsOf(g, 'p2')).toHaveLength(3);
  });

  it('with a cost-1 and a cost-1 Character, a cost-1 may be picked as the "cost 2 or less" one and the other as the "cost 1 or less" one', () => {
    const g = game();
    choose(g, [opp(g, SC.c1)]);
    choose(g, [opp(g, SC.navy1)]);
    orderCards(g, []);
    expect(charsOf(g, 'p2')).toEqual([SC.c2, SC.c3].sort());
    expect(deckOf(g, 'p2')).toHaveLength(4);
  });

  it('"up to 1": choosing none for both places nothing', () => {
    const g = game();
    chooseNone(g);
    chooseNone(g);
    expect(charsOf(g, 'p2')).toHaveLength(4);
    expect(deckOf(g, 'p2')).toEqual(OPP_DECK);
  });

  it('either choice can be skipped on its own: only the cost-2 Character is placed', () => {
    const g = game();
    choose(g, [opp(g, SC.c2)]);
    chooseNone(g);
    orderCards(g, []);
    expect(deckOf(g, 'p2')).toEqual([SC.c7, SC.c7, SC.c2]);
    expect(charsOf(g, 'p2')).toHaveLength(3);
  });

  it('Q&A: the owner of the cards (the opponent) decides the order they are placed in', () => {
    const g = game();
    choose(g, [opp(g, SC.c2)]);
    choose(g, [opp(g, SC.c1)]);
    expect(kind(g)).toBe('order');
    expect(g.decider).toBe('p2');
    orderCards(g, [SC.c1, SC.c2]);
    expect(deckOf(g, 'p2')).toEqual([SC.c7, SC.c7, SC.c1, SC.c2]);
  });

  it("only the opponent's Characters are offered, not mine", () => {
    const g = game(undefined, { characters: [SC.c1, SC.c2] });
    expect(choiceCards(g)).toEqual([SC.c1, SC.c2, SC.navy1].sort());
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(3);
    chooseNone(g);
    chooseNone(g);
  });

  it('[Trigger]: activates the [Main] effect', () => {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { life: [EV, SC.sunny, SC.sunny, SC.sunny] }),
      side(SC.croc, SC.c1, { characters: [SC.c4, SC.c2], deck: OPP_DECK }),
    );
    attackLeader(g, g.find('p2', 'characters', SC.c4));
    endCounter(g);
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    orderCards(g, []);
    expect(charsOf(g, 'p2')).toEqual([SC.c4]);
    expect(deckOf(g, 'p2')[deckOf(g, 'p2').length - 1]).toBe(SC.c2);
  });
});
