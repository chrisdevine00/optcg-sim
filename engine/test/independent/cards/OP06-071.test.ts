/**
 * OP06-071 Gild Tesoro (Character, Purple, cost 5, 6000, Counter +1000, {FILM}/{Grantesoro}).
 *
 * Card text: "[On Play] DON!! -1 (You may return the specified number of DON!! cards from your field
 * to your DON!! deck.): If your Leader has the [FILM] type, add up to 2 [FILM] type Character
 * cards with a cost of 4 or less from your trash to your hand."
 *
 * Rules: DON!! -1 is a cost (all or nothing, optional); the Leader condition is read after the
 * cost; "up to 2"; only {FILM} Character cards of cost 4 or less qualify.
 */
import { describe, expect, it } from 'vitest';
import {
  choiceCards,
  drive,
  fieldDon,
  hand,
  kind,
  LD,
  playCard,
  start,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-071';
const GORDON = 'ST05-007'; // FILM, cost 1, 3000
const INDIGO = 'ST05-015'; // FILM, cost 2, 4000
const BINS = 'ST05-013'; // FILM, cost 4, 6000
const ELDORAGGO = 'OP06-070'; // FILM, cost 5, 7000
const NON_FILM = V.c2; // Red vanilla, no FILM type
const FILM_EVENT = 'OP06-078'; // not a FILM Event; used as a non-Character

function game(trashCards: string[], leader: string = LD.film) {
  return start({ leader, p1: { hand: [ID], trash: trashCards }, p2: {} });
}

describe('OP06-071 Gild Tesoro: [On Play] DON!! -1, FILM Leader: add up to 2 FILM Characters (cost 4 or less)', () => {
  it('returns 1 DON!! and adds two FILM Characters from the trash to hand', () => {
    const g = game([GORDON, INDIGO, BINS]);
    playCard(g, ID);
    drive(g, { targets: [GORDON, INDIGO] });
    expect(hand(g)).toEqual([GORDON, INDIGO].sort());
    expect(trash(g)).toEqual([BINS]);
    expect(fieldDon(g)).toBe(9);
  });

  it('"up to 2": a third FILM Character cannot be added', () => {
    const g = game([GORDON, INDIGO, BINS]);
    playCard(g, ID);
    drive(g, { targets: [GORDON, INDIGO, BINS] });
    expect(hand(g)).toHaveLength(2);
    expect(trash(g)).toHaveLength(1);
  });

  it('"up to": may add just 1, or none', () => {
    const g = game([GORDON, INDIGO]);
    playCard(g, ID);
    drive(g, { targets: [INDIGO] });
    expect(hand(g)).toEqual([INDIGO]);
    const h = game([GORDON, INDIGO]);
    playCard(h, ID);
    drive(h, { targets: [] });
    expect(hand(h)).toEqual([]);
    expect(fieldDon(h)).toBe(9);
  });

  it('cost 4 or less: a cost-4 FILM Character is offered, a cost-5 one is not', () => {
    const g = game([BINS, ELDORAGGO]);
    playCard(g, ID);
    drive(g, { stop: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([BINS]);
  });

  it('only FILM Characters: a non-FILM Character and an Event are not offered', () => {
    const g = game([NON_FILM, FILM_EVENT, GORDON]);
    playCard(g, ID);
    drive(g, { stop: true });
    expect(choiceCards(g)).toEqual([GORDON]);
  });

  it('the Leader must have the FILM type: with a non-FILM Leader nothing is added (the DON!! is still returned)', () => {
    const g = game([GORDON], LD.kaido);
    playCard(g, ID);
    drive(g, { targets: [GORDON] });
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toEqual([GORDON]);
  });

  it('declining the DON!! -1 cost: nothing is returned and nothing is added', () => {
    const g = game([GORDON]);
    playCard(g, ID);
    drive(g, { accept: false });
    expect(fieldDon(g)).toBe(10);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toEqual([GORDON]);
  });

  it('an empty trash: the effect finds nothing and ends at Main', () => {
    const g = game([]);
    playCard(g, ID);
    drive(g, {});
    expect(kind(g)).toBe('main');
    expect(hand(g)).toEqual([]);
  });

  it('the DON!! -1 comes on top of the play cost: 5 paid (rested) and 1 returned leaves 9 on the field', () => {
    const g = game([GORDON]);
    playCard(g, ID);
    drive(g, { targets: [GORDON] });
    // paid 5 (rested) then returned 1: 9 on the field
    expect(fieldDon(g)).toBe(9);
  });
});
