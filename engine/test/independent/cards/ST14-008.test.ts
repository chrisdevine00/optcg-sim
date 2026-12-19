/**
 * ST14-008 Haredas (Black Character, cost 1, 0 power, Counter +2000, {Sky Island}).
 * "[Activate:Main] You may rest this Character: Up to 1 of your black "Straw Hat Crew" type Characters
 *  gains +2 cost until the end of your opponent's next turn. Then, if you have a Character with a cost
 *  of 8 or more, draw 1 card and trash 1 card from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  choices,
  chooseNone,
  costOf,
  deck,
  hand,
  idle,
  isRested,
  kind,
  LDR,
  mk,
  offeredCards,
  pick,
  S,
  SH,
  trash,
} from './helpers-st10-14-ind-g2.ts';

const H = 'ST14-008';
const board = (mine: (string | { card: string; rested?: boolean })[], extra: object = {}) =>
  mk({ leader: LDR.black, characters: [H, ...mine], deck: [S.c5, S.c4], ...extra }, {});

describe('ST14-008 Haredas', () => {
  it('rests itself as the cost and gives the chosen black Straw Hat Crew Character +2 cost', () => {
    const g = board([SH.c5]);
    activate(g, at(g, 'p1', 'characters', H));
    expect(isRested(g, at(g, 'p1', 'characters', H))).toBe(true);
    pick(g, at(g, 'p1', 'characters', SH.c5));
    expect(costOf(g, at(g, 'p1', 'characters', SH.c5))).toBe(7);
  });

  it('only black Straw Hat Crew Characters are offered', () => {
    const g = board([SH.c5, SH.navy2, S.c1]);
    activate(g, at(g, 'p1', 'characters', H));
    expect(offeredCards(g)).toEqual([SH.c5]);
  });

  it('cannot be activated while Haredas is rested (the cost cannot be paid)', () => {
    const g = board([SH.c5]);
    const g2 = mk({ leader: LDR.black, characters: [{ card: H, rested: true }, SH.c5] }, {});
    expect(canActivate(g2, at(g2, 'p1', 'characters', H))).toBe(false);
    expect(canActivate(g, at(g, 'p1', 'characters', H))).toBe(true);
  });

  it('with an 8-cost Character: draws 1 then trashes 1 card from the hand', () => {
    const g = board([SH.c8], { hand: [S.c1, S.c2] });
    activate(g, at(g, 'p1', 'characters', H));
    pick(g, at(g, 'p1', 'characters', SH.c8));
    expect(hand(g)).toHaveLength(3);
    expect(kind(g)).toBe('choose');
    pick(g, at(g, 'p1', 'hand', S.c2));
    expect(hand(g).sort()).toEqual([S.c1, S.c5].sort());
    expect(trash(g, 'p1')).toEqual([S.c2]);
    expect(deck(g)).toEqual([S.c4]);
  });

  it('the +2 cost counts for the condition: a 6-cost Character becomes 8, so the draw and trash happen', () => {
    const g = board([SH.c6], { hand: [S.c1] });
    activate(g, at(g, 'p1', 'characters', H));
    pick(g, at(g, 'p1', 'characters', SH.c6));
    expect(hand(g)).toHaveLength(2);
    pick(g, at(g, 'p1', 'hand', S.c1));
    expect(trash(g, 'p1')).toEqual([S.c1]);
  });

  it('a 5-cost Character stays below 8 (7 after +2): no draw, no trash', () => {
    const g = board([SH.c5], { hand: [S.c1] });
    activate(g, at(g, 'p1', 'characters', H));
    pick(g, at(g, 'p1', 'characters', SH.c5));
    expect(hand(g)).toEqual([S.c1]);
    expect(trash(g, 'p1')).toEqual([]);
    expect(idle(g)).toBe(true);
  });

  it('the trash is mandatory: the player cannot keep all the cards', () => {
    const g = board([SH.c8], { hand: [S.c1] });
    activate(g, at(g, 'p1', 'characters', H));
    pick(g, at(g, 'p1', 'characters', SH.c8));
    expect(kind(g)).toBe('choose');
    expect(g.legal().some((a) => a.type === 'done')).toBe(false);
    expect(choices(g)).toHaveLength(2);
  });

  it('the cost is paid even if no Character is chosen ("up to 1")', () => {
    const g = board([SH.c5]);
    activate(g, at(g, 'p1', 'characters', H));
    chooseNone(g);
    expect(isRested(g, at(g, 'p1', 'characters', H))).toBe(true);
    expect(costOf(g, at(g, 'p1', 'characters', SH.c5))).toBe(5);
  });
});
