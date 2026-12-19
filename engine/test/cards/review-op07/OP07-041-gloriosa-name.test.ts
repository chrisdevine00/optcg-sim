/**
 * Review m6b-OP-07 R1: OP07-041 Gloriosa's self-exclusion. The card says "other than [Gloriosa
 * (Grandma Nyon)]": the printed name of OP07-041 and OP14-103. OP17-046 and EB05-052 are named
 * [Gloriosa] (official card list; Limitless card names), a different name, and both are
 * {Amazon Lily}, so the text lets OP07-041 add them. The data keeps every one of them as
 * "Gloriosa" and the script filters `not: { name: 'Gloriosa' }`, so they cannot be taken.
 */
import { describe, expect, it } from 'vitest';
import {
  choiceCards,
  fill,
  game,
  playCard,
  RED,
  SC,
} from '../../independent/cards/helpers-op07-ind-g2.ts';

const ME = 'OP07-041';
/** OP17-046 Gloriosa: blue {Amazon Lily} / {Rocks Pirates} Character, printed name [Gloriosa]. */
const YOUNG_GLORIOSA = 'OP17-046';

const setup = (top: string[]) =>
  game({ hand: [ME], costArea: { active: 1, rested: 0 }, deck: [...top, ...fill(RED, 10)] });

describe('R1 OP07-041: "other than [Gloriosa (Grandma Nyon)]" by printed name', () => {
  it('another copy of OP07-041 (Gloriosa (Grandma Nyon)) is not a candidate (control)', () => {
    const g = setup([ME, SC.amazon, SC.c2p4, SC.c3p5, SC.c1p3]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.amazon]);
  });

  it.fails('OP17-046 [Gloriosa], an {Amazon Lily} card with another name, can be added', () => {
    const g = setup([YOUNG_GLORIOSA, SC.c2p4, SC.c3p5, SC.c1p3, SC.c4p6]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([YOUNG_GLORIOSA]);
  });
});
