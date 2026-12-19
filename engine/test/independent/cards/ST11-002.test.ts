/**
 * ST11-002 Uta (Character, Green, cost 3, 4000, Counter +1000, {FILM}).
 * "[Blocker] [End of Your Turn] You may trash 1 Event from your hand: Set up to 1 of your {FILM} type
 *  Characters as active."
 *
 * Scenery: P-015 Sunny-Kun is a {FILM} Character; OP01-023 Marco is not. ST10-015 and ST10-016 are
 * Events, ST05-007 Gordon is a Character card.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  atMain,
  choose,
  chooseNone,
  choices,
  decline,
  endTurn,
  hand,
  kind,
  skipUnusable,
  pos,
  trash,
  VN,
  X,
} from './helpers-st10-14-ind-g1.ts';
import { attack } from '../helpers.ts';

const U = 'ST11-002';
const EVT = 'ST10-015';
const EVT2 = 'ST10-016';
const rested = (card: string) => ({ card, rested: true });
const isRested = (g: ReturnType<typeof pos>, card: string, nth = 0) =>
  g.zone('p1', 'characters').filter((c) => c.card === card)[nth]!.rested;

describe('ST11-002 Uta', () => {
  it('[Blocker]: can block an attack', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', U)),
    ).toBe(true);
  });

  it('at the end of my turn: trash an Event from hand to set a rested {FILM} Character active', () => {
    const g = pos({ characters: [U, rested(X.sunny)], hand: [EVT] }, {});
    endTurn(g);
    expect(kind(g)).toBe('optional');
    accept(g);
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', EVT)]);
    choose(g, [at(g, 'p1', 'characters', X.sunny)]);
    expect(isRested(g, X.sunny)).toBe(false);
    expect(trash(g)).toEqual([EVT]);
    expect(hand(g)).toEqual([]);
  });

  it('Uta herself is a {FILM} Character and can be set active', () => {
    const g = pos({ characters: [rested(U)], hand: [EVT] }, {});
    endTurn(g);
    accept(g);
    if (kind(g) === 'choose' && choices(g).includes(at(g, 'p1', 'hand', EVT)))
      choose(g, [at(g, 'p1', 'hand', EVT)]);
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', U)]);
    expect(isRested(g, U)).toBe(false);
  });

  it('"You may": declining trashes nothing and sets nothing', () => {
    const g = pos({ characters: [U, rested(X.sunny)], hand: [EVT] }, {});
    endTurn(g);
    decline(g);
    expect(hand(g)).toEqual([EVT]);
    expect(trash(g)).toEqual([]);
    // The turn passed to the opponent; Sunny-Kun is still rested.
    expect(isRested(g, X.sunny)).toBe(true);
  });

  it('the cost must be an Event: with only a Character card in hand the effect cannot be used', () => {
    const g = pos({ characters: [U, rested(X.sunny)], hand: [VN.c3] }, {});
    endTurn(g);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(hand(g)).toEqual([VN.c3]);
    expect(isRested(g, X.sunny)).toBe(true);
  });

  it('with an Event and a Character in hand, only the Event can be trashed', () => {
    const g = pos({ characters: [U, rested(X.sunny)], hand: [VN.c3, EVT] }, {});
    endTurn(g);
    accept(g);
    if (kind(g) === 'choose' && choices(g).includes(at(g, 'p1', 'hand', EVT))) {
      expect(choices(g)).toEqual([at(g, 'p1', 'hand', EVT)]);
      choose(g, [at(g, 'p1', 'hand', EVT)]);
    }
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', X.sunny)]);
    expect(trash(g)).toEqual([EVT]);
    expect(hand(g)).toEqual([VN.c3]);
  });

  it('only 1 Event is trashed even with two in hand', () => {
    const g = pos({ characters: [U, rested(X.sunny)], hand: [EVT, EVT2] }, {});
    endTurn(g);
    accept(g);
    if (kind(g) === 'choose' && choices(g).includes(at(g, 'p1', 'hand', EVT2))) {
      choose(g, [at(g, 'p1', 'hand', EVT2)]);
    }
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', X.sunny)]);
    expect(trash(g)).toEqual([EVT2]);
    expect(hand(g)).toEqual([EVT]);
  });

  it('a non-{FILM} Character is not a legal target', () => {
    const g = pos({ characters: [U, rested(VN.c3)], hand: [EVT] }, {});
    endTurn(g);
    accept(g);
    if (kind(g) === 'choose' && choices(g).includes(at(g, 'p1', 'hand', EVT)))
      choose(g, [at(g, 'p1', 'hand', EVT)]);
    expect(choices(g)).not.toContain(at(g, 'p1', 'characters', VN.c3));
    if (kind(g) === 'choose') chooseNone(g);
    expect(isRested(g, VN.c3)).toBe(true);
  });

  it('"up to 1": sets only one of two rested {FILM} Characters', () => {
    const g = pos({ characters: [U, rested(X.sunny), rested(X.gordon)], hand: [EVT] }, {});
    endTurn(g);
    accept(g);
    if (kind(g) === 'choose' && choices(g).includes(at(g, 'p1', 'hand', EVT)))
      choose(g, [at(g, 'p1', 'hand', EVT)]);
    choose(g, [at(g, 'p1', 'characters', X.sunny)]);
    expect(isRested(g, X.sunny)).toBe(false);
    expect(isRested(g, X.gordon)).toBe(true);
  });

  it('with no Event in hand nothing is asked at the end of the turn', () => {
    const g = pos({ characters: [U, rested(X.sunny)], hand: [] }, {});
    endTurn(g);
    skipUnusable(g, 'p1'); // the engine asks even when the cost cannot be paid (kit.ts)
    expect(atMain(g, 'p2')).toBe(true);
  });

  it("only at the end of MY turn: nothing is asked at the end of the opponent's turn", () => {
    const g = pos({ characters: [U, rested(X.sunny)], hand: [EVT] }, {}, 'p2');
    endTurn(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(hand(g)).toContain(EVT);
    expect(trash(g)).toEqual([]);
  });
});
