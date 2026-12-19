/**
 * OP05-041 Sakazuki (Leader, Blue/Black, 5000 power, 4 Life, Navy).
 *
 * Card text: "[Activate: Main] [Once Per Turn] You may trash 1 card from your hand: Draw 1 card.
 * [When Attacking] Give up to 1 of your opponent's Characters -1 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  attack,
  canActivate,
  choose,
  choiceCards,
  chooseNone,
  choices,
  costOf,
  deckOf,
  endTurn,
  handOf,
  kind,
  mine,
  passBlock,
  passCounter,
  payWith,
  throughOpponentTurn,
  trashOf,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-041';

function game(hand: string[], oppChars: string[] = [], deckTop: string[] = [V.c2]): TestGame {
  return mine(
    ME,
    { hand, deck: [...deckTop, ...Array(14).fill(V.filler)] },
    { characters: oppChars },
  );
}
/** Activate the draw ability, paying with the given hand card. */
function draw(g: TestGame, cost: string) {
  activate(g, g.leader('p1'));
  payWith(g, [g.find('p1', 'hand', cost)]);
}

describe('OP05-041 Sakazuki: [Activate: Main] [Once Per Turn] trash 1 card: draw 1 card', () => {
  it('happy path: trashes the chosen hand card and draws the top card', () => {
    const g = game([V.c1, V.c3]);
    draw(g, V.c1);
    expect(trashOf(g)).toEqual([V.c1]);
    expect(handOf(g)).toEqual([V.c2, V.c3].sort());
    expect(deckOf(g)).toHaveLength(14);
  });

  it('with several cards in hand I choose which one to trash', () => {
    const g = game([V.c1, V.c3]);
    draw(g, V.c3);
    expect(trashOf(g)).toEqual([V.c3]);
  });

  it('[Once Per Turn]: a second activation the same turn is not offered', () => {
    const g = game([V.c1, V.c3]);
    draw(g, V.c1);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('[Once Per Turn] resets: it can be used again on my next turn', () => {
    const g = game([V.c1, V.c3]);
    draw(g, V.c1);
    throughOpponentTurn(g);
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('it cannot be activated with an empty hand (the cost cannot be paid)', () => {
    const g = game([]);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('the net hand size stays the same (trash 1, draw 1)', () => {
    const g = game([V.c1, V.c3, V.c4]);
    draw(g, V.c1);
    expect(handOf(g)).toHaveLength(3);
  });

  it('it can be activated with a single card in hand (that card is trashed, the drawn card remains)', () => {
    const g = game([V.c1]);
    draw(g, V.c1);
    expect(handOf(g)).toEqual([V.c2]);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });
});

describe('OP05-041 Sakazuki: [When Attacking] give up to 1 opposing Character -1 cost this turn', () => {
  it('happy path: the chosen Character gets -1 cost', () => {
    const g = game([], [V.c4, V.c2]);
    attack(g, g.leader('p1'), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(costOf(g, g.find('p2', 'characters', V.c4))).toBe(3);
    expect(costOf(g, g.find('p2', 'characters', V.c2))).toBe(2);
  });

  it('only the opponent’s Characters can be chosen (not their Leader, not mine)', () => {
    const g = mine(ME, { characters: [V.c1] }, { characters: [V.c4] });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(choiceCards(g)).toEqual([V.c4]);
    expect(choices(g)).not.toContain(g.leader('p2'));
  });

  it('"up to 1": choosing nobody changes no cost', () => {
    const g = game([], [V.c4]);
    attack(g, g.leader('p1'), g.leader('p2'));
    chooseNone(g);
    expect(costOf(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it('only one Character is affected even with two on the opponent’s side', () => {
    const g = game([], [V.c4, V.c5]);
    attack(g, g.leader('p1'), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', V.c5)]);
    expect(costOf(g, g.find('p2', 'characters', V.c4))).toBe(4);
    expect(costOf(g, g.find('p2', 'characters', V.c5))).toBe(4);
  });

  it('"during this turn": the cost reduction lasts through my turn and is gone on the opponent’s turn', () => {
    const g = game([], [V.c4]);
    attack(g, g.leader('p1'), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    passBlock(g);
    passCounter(g);
    expect(costOf(g, g.find('p2', 'characters', V.c4))).toBe(3);
    endTurn(g);
    expect(costOf(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it('it does not fire for the Activate: Main draw (no attack, no cost change)', () => {
    const g = game([V.c1], [V.c4]);
    draw(g, V.c1);
    expect(costOf(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it('a cost-1 Character goes down to cost 0', () => {
    const g = game([], [V.c1]);
    attack(g, g.leader('p1'), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(costOf(g, g.find('p2', 'characters', V.c1))).toBe(0);
  });
});
