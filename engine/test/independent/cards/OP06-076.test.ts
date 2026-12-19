/**
 * OP06-076 Hitokiri Kamazo (Character, Purple, cost 4, 5000, Counter +2000, {Kid Pirates}/
 * {Supernovas}/{SMILE}).
 *
 * Card text: "[Your Turn][Once Per Turn] When a DON!! card on your field is returned to your DON!!
 * deck, K.O. up to 1 of your opponent's Characters with a cost of 2 or less."
 *
 * Rules: triggers on my turn only, once per turn, whenever a DON!! card of mine returns to the DON!!
 * deck (by any effect or cost); "up to 1"; cost 2 or less.
 * Scenery: OP06-062 Vinsmoke Judge's [Activate: Main] [Once Per Turn] DON!! -1 returns 1 DON!!;
 * OP09-072 Franky's [On Play] "DON!! -2, you may trash 1 card" returns 2.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  chars,
  choiceCards,
  drive,
  fieldDon,
  kind,
  playCard,
  start,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-076';
const JUDGE = 'OP06-062';
const FRANKY = 'OP09-072';

function game(opp: string[], mine: string[] = [ID, JUDGE], hand: string[] = []) {
  return start({ p1: { characters: mine, hand }, p2: { characters: opp } });
}

describe('OP06-076 Hitokiri Kamazo: [Your Turn][Once Per Turn] when my DON!! is returned, K.O. cost 2 or less', () => {
  it("returning a DON!! (Judge's DON!! -1) K.O.s an opponent Character with cost 2 or less", () => {
    const g = game([V.c2, V.c4]);
    activate(g, g.find('p1', 'characters', JUDGE));
    drive(g, { targets: [V.c2] });
    expect(trash(g, 'p2')).toEqual([V.c2]);
    expect(chars(g, 'p2')).toEqual([V.c4]);
    expect(fieldDon(g)).toBe(9);
  });

  it('only cost 2 or less is offered: cost 3 and 4 are not', () => {
    const g = game([V.c1, V.c2, V.c3, V.c4]);
    activate(g, g.find('p1', 'characters', JUDGE));
    drive(g, { stop: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g).sort()).toEqual([V.c1, V.c2].sort());
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = game([V.c2]);
    activate(g, g.find('p1', 'characters', JUDGE));
    drive(g, { targets: [] });
    expect(chars(g, 'p2')).toEqual([V.c2]);
  });

  it("only 1 Character is K.O.'d even if two are eligible", () => {
    const g = game([V.c1, V.c2]);
    activate(g, g.find('p1', 'characters', JUDGE));
    drive(g, { targets: [V.c1, V.c2] });
    expect(trash(g, 'p2')).toHaveLength(1);
    expect(chars(g, 'p2')).toHaveLength(1);
  });

  it('[Once Per Turn]: a second DON!! return in the same turn (a second Judge) K.O. nothing more', () => {
    const g = game([V.c1, V.c2], [ID, JUDGE, JUDGE]);
    activate(g, g.find('p1', 'characters', JUDGE, 0));
    drive(g, { targets: [V.c1] });
    activate(g, g.find('p1', 'characters', JUDGE, 1));
    drive(g, { targets: [V.c2] });
    expect(trash(g, 'p2')).toEqual([V.c1]);
    expect(chars(g, 'p2')).toEqual([V.c2]);
    expect(fieldDon(g)).toBe(8);
  });

  it("returning 2 DON!! at once (Franky's DON!! -2) still K.O.s only 1 Character", () => {
    const g = game([V.c1, V.c2], [ID], [FRANKY, V.c1]);
    playCard(g, FRANKY);
    drive(g, { cost: [V.c1], targets: [V.c1, V.c2] });
    expect(trash(g, 'p2')).toHaveLength(1);
    expect(fieldDon(g)).toBe(8);
  });

  it('control: without Kamazo on the field the same DON!! return K.O.s nothing', () => {
    const g = game([V.c2], [JUDGE]);
    activate(g, g.find('p1', 'characters', JUDGE));
    drive(g);
    expect(chars(g, 'p2')).toEqual([V.c2]);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it("only the opponent's Characters are offered, not mine", () => {
    const g = start({ p1: { characters: [ID, JUDGE, V.c1] }, p2: { characters: [V.c2] } });
    activate(g, g.find('p1', 'characters', JUDGE));
    drive(g, { stop: true });
    expect(choiceCards(g)).toEqual([V.c2]);
  });
});
