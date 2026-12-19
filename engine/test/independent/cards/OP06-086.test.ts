/**
 * OP06-086 Gecko Moria (Character, Black, cost 8, 9000, {The Seven Warlords of the Sea}/{Thriller
 * Bark Pirates}).
 *
 * Card text: "[On Play] Choose up to 1 Character card with a cost of 4 or less and up to 1 Character
 * card with a cost of 2 or less from your trash. Play 1 card and play the other card rested."
 *
 * Rules: both choices are "up to 1" and independent; the cost 4 or less and cost 2 or less limits
 * apply to their own pick; one of the chosen cards is played active and the other rested.
 * Q&A (OP06-086): if only 1 card is played, it is played active, not rested; the trash is my own.
 */
import { describe, expect, it } from 'vitest';
import {
  chars,
  choiceCards,
  drive,
  kind,
  playCard,
  start,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-086';
const LOLA = 'OP06-094'; // Black, cost 4, 6000, vanilla
const SAI = 'OP01-012'; // cost 2, 4000, vanilla (Red)
const KOMA = 'OP01-010'; // cost 1, 3000, vanilla (Red)
const KINGDEW = V.c5; // cost 5, 7000

function game(trashCards: string[], mine: string[] = [], opp: string[] = []) {
  return start({ p1: { hand: [ID], trash: trashCards, characters: mine }, p2: { trash: opp } });
}

const isRested = (g: ReturnType<typeof game>, card: string) =>
  g.card(g.find('p1', 'characters', card)).rested;

describe('OP06-086 Gecko Moria: [On Play] play a cost-4-or-less and a cost-2-or-less Character from the trash, one of them rested', () => {
  it('plays both: exactly one is active and the other rested', () => {
    const g = game([LOLA, SAI]);
    playCard(g, ID);
    drive(g, { targets: [LOLA, SAI], ordered: true });
    expect(chars(g)).toEqual([ID, LOLA, SAI].sort());
    expect([isRested(g, LOLA), isRested(g, SAI)].filter(Boolean)).toHaveLength(1);
    expect(trash(g)).toEqual([]);
  });

  it('Q&A: if only 1 Character card is played it is played active, not rested', () => {
    const g = game([LOLA]);
    playCard(g, ID);
    drive(g, { targets: [LOLA] });
    expect(chars(g)).toEqual([ID, LOLA].sort());
    expect(isRested(g, LOLA)).toBe(false);
  });

  it('cost 4 or less: a cost-5 Character is never offered', () => {
    const g = game([KINGDEW, LOLA]);
    playCard(g, ID);
    drive(g, { stop: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).not.toContain(KINGDEW);
  });

  it('a cost-5 Character in the trash is not played (only a cost-5 card there: nothing is played)', () => {
    const g = game([KINGDEW]);
    playCard(g, ID);
    drive(g, { targets: [KINGDEW] });
    expect(chars(g)).toEqual([ID]);
    expect(trash(g)).toEqual([KINGDEW]);
  });

  it('the second pick is limited to cost 2 or less: with a cost-4 and a cost-2 card both can be played, with two cost-4 cards only one can', () => {
    const g = game([LOLA, 'OP06-081']);
    playCard(g, ID);
    drive(g, { targets: [LOLA, 'OP06-081'], ordered: true });
    expect(chars(g).filter((c) => c === LOLA || c === 'OP06-081')).toHaveLength(1);
  });

  it('a cost-2-or-less card may fill the cost-4-or-less pick: two cost-1/2 cards are both played', () => {
    const g = game([SAI, KOMA]);
    playCard(g, ID);
    drive(g, { targets: [SAI, KOMA], ordered: true });
    expect(chars(g)).toEqual([ID, KOMA, SAI].sort());
  });

  it('"up to 1": may choose nothing', () => {
    const g = game([LOLA, SAI]);
    playCard(g, ID);
    drive(g, { targets: [] });
    expect(chars(g)).toEqual([ID]);
    expect(trash(g)).toEqual([LOLA, SAI].sort());
  });

  it('only Character cards are offered: an Event in the trash is not', () => {
    const g = game(['OP06-078', LOLA]);
    playCard(g, ID);
    drive(g, { stop: true });
    expect(choiceCards(g)).toEqual([LOLA]);
  });

  it("it is my trash only: cards in the opponent's trash are not played", () => {
    const g = game([], [], [LOLA, SAI]);
    playCard(g, ID);
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([ID]);
  });
});
