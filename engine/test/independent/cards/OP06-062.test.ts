/**
 * OP06-062 Vinsmoke Judge (Character, Purple, cost 8, 8000, {The Vinsmoke Family}/{GERMA 66}).
 *
 * Card text: "[On Play] DON!! -1 (You may return the specified number of DON!! cards from your field
 * to your DON!! deck.) You may trash 2 cards from your hand: Play up to 4 "GERMA 66" type
 * Character cards with different card names and 4000 power or less from your trash.
 * [Activate: Main] [Once Per Turn] DON!! -1: Rest up to 1 of your opponent's DON!! cards."
 *
 * Rules: costs are paid in full or not at all (CR 8-3-1); "different card names" (no two played
 * cards share a name); "up to" allows fewer; the "GERMA 66" type means the type, so
 * {Kingdom of GERMA} cards do not qualify.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canActivate,
  chars,
  choiceCards,
  donOf,
  drive,
  fieldDon,
  hand,
  kind,
  playCard,
  start,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-062';
const ICHIJI = 'OP06-060'; // GERMA 66, 4000
const NIJI = 'OP06-064'; // GERMA 66, 3000
const YONJI = 'OP06-066'; // GERMA 66, 2000
const REIJU = 'OP06-068'; // GERMA 66, 2000
const NIJI6 = 'OP06-065'; // GERMA 66, 6000
const YONJI5 = 'OP06-067'; // GERMA 66, 5000, [Blocker]
const SORA = 'OP06-063'; // {Kingdom of GERMA}, 0 power
const CLONE = 'OP10-064'; // {Kingdom of GERMA}, 2000

function game(
  trashCards: string[] = [ICHIJI, NIJI, YONJI, REIJU],
  handExtra: string[] = [V.c1, V.c1, V.c1],
) {
  return start({ p1: { hand: [ID, ...handExtra], trash: trashCards }, p2: { characters: [V.c3] } });
}

describe('OP06-062 Vinsmoke Judge: [On Play] DON!! -1, trash 2, play up to 4 GERMA 66', () => {
  it('pays DON!! -1 and 2 cards, then plays all four different GERMA 66 Characters of 4000 or less', () => {
    const g = game();
    playCard(g, ID);
    drive(g, { cost: [V.c1, V.c1], targets: [ICHIJI, NIJI, YONJI, REIJU] });
    expect(chars(g)).toEqual([ID, ICHIJI, NIJI, YONJI, REIJU].sort());
    expect(hand(g)).toEqual([V.c1]);
    expect(trash(g)).toEqual([V.c1, V.c1]);
    expect(fieldDon(g)).toBe(9);
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('"different card names": two Vinsmoke Niji in the trash, only one can be played', () => {
    const g = game([NIJI, NIJI, YONJI]);
    playCard(g, ID);
    drive(g, { cost: [V.c1, V.c1], targets: [NIJI, NIJI, YONJI] });
    expect(chars(g).filter((c) => c === NIJI)).toHaveLength(1);
    expect(chars(g)).toContain(YONJI);
    expect(trash(g).filter((c) => c === NIJI)).toHaveLength(1);
  });

  it('4000 power or less: of Niji 6000, Yonji 5000 and Niji 3000 only the 3000 one is offered', () => {
    const g = game([NIJI6, YONJI5, NIJI]);
    playCard(g, ID);
    drive(g, { cost: [V.c1, V.c1], stop: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([NIJI]);
  });

  it('only the GERMA 66 type: Kingdom of GERMA Characters are not offered', () => {
    const g = game([SORA, CLONE, YONJI]);
    playCard(g, ID);
    drive(g, { cost: [V.c1, V.c1], stop: true });
    expect(choiceCards(g)).toEqual([YONJI]);
  });

  it('with two copies of one name offered together, the second is not choosable once the first is taken', () => {
    const g = game([YONJI, REIJU, REIJU]);
    playCard(g, ID);
    drive(g, { cost: [V.c1, V.c1], stop: true });
    expect(choiceCards(g).sort()).toEqual([REIJU, REIJU, YONJI].sort());
    drive(g, { targets: [REIJU] });
    // second pick (if still pending) may not be a Reiju
    expect(chars(g).filter((c) => c === REIJU)).toHaveLength(1);
  });

  it('"up to": play only two of the four', () => {
    const g = game();
    playCard(g, ID);
    drive(g, { cost: [V.c1, V.c1], targets: [NIJI, YONJI] });
    expect(chars(g)).toEqual([ID, NIJI, YONJI].sort());
    expect(trash(g)).toContain(ICHIJI);
  });

  it('declining the "you may" cost changes nothing: no DON!! returned, no cards trashed, nothing played', () => {
    const g = game();
    playCard(g, ID);
    drive(g, { accept: false });
    expect(chars(g)).toEqual([ID]);
    expect(hand(g)).toHaveLength(3);
    expect(fieldDon(g)).toBe(10);
  });

  it('with fewer than 2 other cards in hand the trash cost cannot be paid, so nothing is played', () => {
    const g = game([NIJI], [V.c1]);
    playCard(g, ID);
    drive(g, { cost: [V.c1], targets: [NIJI] });
    expect(chars(g)).toEqual([ID]);
    expect(hand(g)).toEqual([V.c1]);
  });

  it('[Activate: Main] DON!! -1: rests up to 1 opponent DON!! card', () => {
    const g = start({ p1: { characters: [ID] }, p2: {} });
    expect(canActivate(g, g.find('p1', 'characters', ID))).toBe(true);
    activate(g, g.find('p1', 'characters', ID));
    drive(g);
    expect(fieldDon(g, 'p1')).toBe(9);
    expect(donOf(g, 'p2').rested).toBe(1);
    expect(donOf(g, 'p2').active).toBe(9);
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered', () => {
    const g = start({ p1: { characters: [ID] }, p2: {} });
    activate(g, g.find('p1', 'characters', ID));
    drive(g);
    expect(canActivate(g, g.find('p1', 'characters', ID))).toBe(false);
  });
});
