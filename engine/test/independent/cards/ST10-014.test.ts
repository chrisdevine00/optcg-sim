/**
 * ST10-014 Wire (Character, Purple, cost 3, 3000, Counter +1000, {Kid Pirates}).
 * "[Blocker] [Once Per Turn] When a DON!! card on your field is returned to your DON!! deck, draw 1
 *  card and trash 1 card from your hand."
 * Official Q&A: also activates when the DON!! is returned by an opponent's card; the draw and the
 * trash are not optional.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  canFinish,
  chars,
  choose,
  choices,
  deck,
  endBattle,
  hand,
  kind,
  lawReturnsDon,
  pos,
  ST10,
  trash,
  VN,
  X,
} from './helpers-st10-14-ind-g1.ts';
import { attack } from '../helpers.ts';

const U = 'ST10-014';
const TOP = VN.c4; // the card on top of my deck (Hajrudin, Red, cost 4)

/** Law Leader with Wire; hand and deck as given. */
const game = (hand_: string[], p2: Record<string, unknown> = {}) =>
  pos(
    { leader: ST10.law, characters: [U], hand: hand_, deck: [TOP, ...Array(9).fill(VN.gordon)] },
    p2,
  );

describe('ST10-014 Wire', () => {
  it('[Blocker]: Wire can be chosen to block an attack', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', U)),
    ).toBe(true);
  });

  it('when my DON!! is returned: draws 1 card, then I trash 1 card from my hand', () => {
    const g = game([VN.c3, VN.c2]);
    lawReturnsDon(g);
    expect(hand(g).sort()).toEqual([VN.c3, VN.c2, TOP].sort());
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    // The trash may be any card of the hand, including the card just drawn.
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([VN.c3, VN.c2, TOP].sort());
    choose(g, [at(g, 'p1', 'hand', VN.c3)]);
    expect(hand(g).sort()).toEqual([VN.c2, TOP].sort());
    expect(trash(g)).toEqual([VN.c3]);
    expect(deck(g)).toHaveLength(9);
  });

  it('may trash the card that was just drawn', () => {
    const g = game([VN.c3]);
    lawReturnsDon(g);
    choose(g, [at(g, 'p1', 'hand', TOP)]);
    expect(hand(g)).toEqual([VN.c3]);
    expect(trash(g)).toEqual([TOP]);
  });

  it('with an empty hand: draws 1 and then has to trash it', () => {
    const g = game([]);
    lawReturnsDon(g);
    // Only one card is in hand: the trash is forced (asked or done by the engine).
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', TOP)]);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toEqual([TOP]);
  });

  it('Q&A: the draw and the trash are not optional (no "up to", no skipping)', () => {
    const g = game([VN.c3, VN.c2]);
    lawReturnsDon(g);
    expect(hand(g)).toHaveLength(3); // the draw already happened without being asked
    expect(kind(g)).toBe('choose');
    expect(canFinish(g)).toBe(false); // `done` (choose nothing) is not offered
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
  });

  it('no DON!! returned: no draw', () => {
    const g = game([VN.c3]);
    expect(hand(g)).toEqual([VN.c3]);
    expect(deck(g)).toHaveLength(10);
  });

  it("Q&A: also activates when an opponent's card returns my DON!! (Senor Pink [On K.O.])", () => {
    const g = pos(
      { characters: [U, VN.c6], hand: [VN.c3], deck: [TOP, ...Array(9).fill(VN.gordon)] },
      { characters: [{ card: X.pink, rested: true }] },
    );
    attack(g, at(g, 'p1', 'characters', VN.c6), at(g, 'p2', 'characters', X.pink));
    endBattle(g);
    expect(hand(g).sort()).toEqual([VN.c3, TOP].sort());
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', VN.c3)]);
    expect(trash(g)).toEqual([VN.c3]);
  });

  it('[Once Per Turn]: a second DON!! return in the same turn does not draw again', () => {
    const g = pos(
      {
        leader: ST10.law,
        characters: [U, VN.c6],
        hand: [VN.c3],
        deck: [TOP, ...Array(9).fill(VN.gordon)],
      },
      { characters: [{ card: X.pink, rested: true }] },
    );
    lawReturnsDon(g);
    choose(g, [at(g, 'p1', 'hand', VN.c3)]);
    expect(hand(g)).toEqual([TOP]);
    attack(g, at(g, 'p1', 'characters', VN.c6), at(g, 'p2', 'characters', X.pink));
    endBattle(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(hand(g)).toEqual([TOP]);
    expect(deck(g)).toHaveLength(9);
  });

  it('Wire stays on the field (the effect does not touch it)', () => {
    const g = game([VN.c3]);
    lawReturnsDon(g);
    choose(g, [at(g, 'p1', 'hand', VN.c3)]);
    expect(chars(g, 'p1')).toEqual([U]);
  });
});
