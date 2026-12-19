/**
 * OP02-096 Kuzan (Black Character, cost 4, 5000, no Counter, type Navy).
 *
 * Card text: "[On Play] Draw 1 card. [When Attacking] Give up to 1 of your opponent's Characters −4 cost
 * during this turn."
 *
 * Rules: [On Play] draws exactly 1 card and is not optional. [When Attacking] triggers whenever Kuzan
 * attacks (Leader or Character), "up to 1" lets the player choose none (CR 8-4-4-1). A cost reduced
 * below 0 is treated as 0 (CR 1-3-6-2). "During this turn" ends at the end of the turn.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, noDefence, play } from '../helpers.ts';
import {
  C,
  choiceCards,
  choose,
  chooseNone,
  decisionKind,
  endTurnOf,
  fillN,
  kind,
  mine,
  OP,
  sorted,
} from './helpers-op02-ind-g4.ts';

const ME = OP.kuzan;

function swing(p2Chars: (string | { card: string; rested: boolean })[] = [C.c5, C.c2], p1 = {}) {
  const g = mine({ characters: [ME], ...p1 }, { characters: p2Chars });
  attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
  return g;
}

describe('OP02-096 Kuzan: [On Play] draw 1 card', () => {
  it('draws exactly 1 card, the top card of the deck, without asking', () => {
    const g = mine({ hand: [ME], deck: [C.c3, C.c2, ...fillN(C.fill, 13)] });
    play(g, g.find('p1', 'hand', ME));
    expect(decisionKind(g)).toBe('main');
    expect(sorted(g, 'p1', 'hand')).toEqual([C.c3]);
    expect(g.zone('p1', 'deck')).toHaveLength(14);
  });

  it('the [When Attacking] effect does not happen when Kuzan is played', () => {
    const g = mine({ hand: [ME] }, { characters: [C.c5] });
    play(g, g.find('p1', 'hand', ME));
    expect(g.card(g.find('p2', 'characters', C.c5)).cost).toBe(5);
  });
});

describe('OP02-096 Kuzan: [When Attacking] up to 1 opposing Character gets −4 cost this turn', () => {
  it('attacking the Leader: the chosen Character’s cost drops by 4 (5 becomes 1)', () => {
    const g = swing();
    choose(g, [g.find('p2', 'characters', C.c5)]);
    expect(g.card(g.find('p2', 'characters', C.c5)).cost).toBe(1);
    expect(g.card(g.find('p2', 'characters', C.c2)).cost).toBe(2);
  });

  it('attacking a rested Character triggers it too', () => {
    const g = mine({ characters: [ME] }, { characters: [{ card: C.c1, rested: true }, C.c5] });
    attack(g, g.find('p1', 'characters', ME), g.find('p2', 'characters', C.c1));
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', C.c5)]);
    expect(g.card(g.find('p2', 'characters', C.c5)).cost).toBe(1);
  });

  it('offers only opposing Characters, not my own', () => {
    const g = swing([C.c5, C.c2], { characters: [ME, C.c3] });
    expect(choiceCards(g)).toEqual([C.c2, C.c5].sort());
  });

  it('"up to 1": at most one Character is affected', () => {
    const g = swing();
    choose(g, [g.find('p2', 'characters', C.c2)]);
    expect(g.card(g.find('p2', 'characters', C.c5)).cost).toBe(5);
  });

  it('"up to 1": may choose none', () => {
    const g = swing();
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', C.c5)).cost).toBe(5);
    expect(g.card(g.find('p2', 'characters', C.c2)).cost).toBe(2);
  });

  it('a cost lower than 4 goes to 0, not below (cost 2 −4 is treated as 0)', () => {
    const g = swing();
    choose(g, [g.find('p2', 'characters', C.c2)]);
    expect(g.card(g.find('p2', 'characters', C.c2)).cost).toBe(0);
  });

  it('only the cost changes: the Character’s power is unchanged', () => {
    const g = swing();
    choose(g, [g.find('p2', 'characters', C.c5)]);
    expect(g.power(g.find('p2', 'characters', C.c5))).toBe(7000);
  });

  it('the reduction ends with the turn: the cost is back to 5 on the opponent’s turn', () => {
    const g = swing();
    choose(g, [g.find('p2', 'characters', C.c5)]);
    noDefence(g);
    endTurnOf(g, 'p1');
    expect(g.card(g.find('p2', 'characters', C.c5)).cost).toBe(5);
  });

  it('with no opposing Characters nothing is asked and the attack goes on', () => {
    const g = swing([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('block');
  });

  it('a cost-5 Character reduced to 1 can then be K.O.’d by a cost-3-or-less effect (Koby)', () => {
    const g = mine({ characters: [ME], hand: [OP.koby, C.c1] }, { characters: [C.c5] });
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', C.c5)]);
    noDefence(g);
    play(g, g.find('p1', 'hand', OP.koby));
    act(g, { type: 'optional', accept: true });
    choose(g, [g.find('p1', 'hand', C.c1)]);
    choose(g, [g.find('p2', 'characters', C.c5)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
  });
});
