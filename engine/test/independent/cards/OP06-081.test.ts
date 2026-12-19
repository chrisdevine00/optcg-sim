/**
 * OP06-081 Absalom (Character, Black, cost 4, 5000, Counter +1000, {Thriller Bark Pirates}).
 *
 * Card text: "[On Play] You may return 2 cards from your trash to the bottom of your deck in any
 * order: K.O. up to 1 Character with a cost of 2 or less."
 *
 * Rules: the cost (2 cards from my trash) is all or nothing and optional (CR 8-3-1); "Character"
 * with no owner means either player's Character; "up to 1"; cost 2 or less.
 */
import { describe, expect, it } from 'vitest';
import {
  chars,
  choiceCards,
  deck,
  drive,
  kind,
  playCard,
  start,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-081';
const A = 'OP02-097'; // trash fodder (Black Navy, cost 1)
const B = 'OP02-107'; // trash fodder (Black Navy, cost 2)
const FILL = 'OP02-060';

function game(opp: string[], mine: string[] = [], trashCards: string[] = [A, B]) {
  return start({
    p1: { hand: [ID], characters: mine, trash: trashCards, deck: [FILL, FILL, FILL] },
    p2: { characters: opp },
  });
}

describe('OP06-081 Absalom: [On Play] return 2 trash cards to the deck bottom: K.O. a Character with cost 2 or less', () => {
  it('returns 2 cards from the trash to the bottom of the deck and K.O.s the chosen Character', () => {
    const g = game([V.c2]);
    playCard(g, ID);
    drive(g, { cost: [A, B], targets: [V.c2] });
    expect(trash(g)).toEqual([]);
    expect(deck(g)).toHaveLength(5);
    expect(deck(g).slice(-2).sort()).toEqual([A, B].sort());
    expect(trash(g, 'p2')).toEqual([V.c2]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('cost 2 or less: a cost-3 Character is not offered', () => {
    const g = game([V.c1, V.c3]);
    playCard(g, ID);
    drive(g, { cost: [A, B], stop: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([V.c1]);
  });

  it('"Character" is not limited to the opponent: my own cost-1 Character may be chosen too', () => {
    const g = game([V.c2], [V.c1]);
    playCard(g, ID);
    drive(g, { cost: [A, B], stop: true });
    expect(choiceCards(g).sort()).toEqual([V.c1, V.c2].sort());
  });

  it('K.O.s my own Character when chosen', () => {
    const g = game([V.c2], [V.c1]);
    playCard(g, ID);
    drive(g, { cost: [A, B], targets: [V.c1] });
    expect(trash(g)).toEqual([V.c1]);
    expect(chars(g)).toEqual([ID]);
  });

  it('"up to 1": only 1 Character is K.O.\'d', () => {
    const g = game([V.c1, V.c2]);
    playCard(g, ID);
    drive(g, { cost: [A, B], targets: [V.c1, V.c2] });
    expect(chars(g, 'p2')).toHaveLength(1);
  });

  it('"up to 1": may K.O. nothing; the cost is still paid', () => {
    const g = game([V.c2]);
    playCard(g, ID);
    drive(g, { cost: [A, B], targets: [] });
    expect(chars(g, 'p2')).toEqual([V.c2]);
    expect(trash(g)).toEqual([]);
  });

  it("declining the cost: the trash is untouched and nothing is K.O.'d", () => {
    const g = game([V.c2]);
    playCard(g, ID);
    drive(g, { accept: false });
    expect(trash(g)).toEqual([A, B].sort());
    expect(chars(g, 'p2')).toEqual([V.c2]);
  });

  it("with only 1 card in the trash the cost of 2 cannot be paid: nothing is K.O.'d", () => {
    const g = game([V.c2], [], [A]);
    playCard(g, ID);
    drive(g, { cost: [A], targets: [V.c2] });
    expect(chars(g, 'p2')).toEqual([V.c2]);
    expect(trash(g)).toEqual([A]);
  });

  it('the played Absalom itself (cost 4) is not a legal target', () => {
    const g = game([V.c2]);
    playCard(g, ID);
    drive(g, { cost: [A, B], stop: true });
    expect(choiceCards(g)).toEqual([V.c2]);
  });
});
