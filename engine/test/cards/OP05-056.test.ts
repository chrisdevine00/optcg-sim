/** OP05-056 X.Barrels. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  canPick,
  cardsIn,
  decline,
  expectDecision,
  hand,
  mk,
  pick,
  play,
  V,
} from './helpers-op05g2.ts';
import { dec } from './helpers.ts';

const ID = 'OP05-056';

describe('OP05-056 X.Barrels', () => {
  const setup = (chars: string[] = [V.c2, V.c3]) =>
    mk({ hand: [ID], characters: chars, deck: [V.c1, V.c5, V.c6] });

  it('[On Play]: places 1 of your other Characters at the bottom of your deck: draw 1 card', () => {
    const g = setup();
    play(g, ID);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(canPick(g, at(g, 'p1', 'characters', V.c2))).toBe(true);
    expect(canPick(g, at(g, 'p1', 'characters', V.c3))).toBe(true);
    expect(canPick(g, at(g, 'p1', 'characters', ID))).toBe(false); // other than this Character
    pick(g, [at(g, 'p1', 'characters', V.c3)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([V.c2, ID]);
    const deck = cardsIn(g, 'p1', 'deck');
    expect(deck).toEqual([V.c5, V.c6, V.c3]); // the card went to the bottom, then the top card was drawn
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('may be declined: nothing is placed and nothing is drawn', () => {
    const g = setup();
    play(g, ID);
    decline(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([V.c2, V.c3, ID]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('with no other Character the cost cannot be paid and nothing is drawn', () => {
    const g = setup([]);
    play(g, ID);
    if (dec(g)?.kind === 'optional') {
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(g);
    }
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID]);
  });

  it("a rested Character qualifies; the opponent's Characters do not", () => {
    const g = mk(
      { hand: [ID], characters: [{ card: V.c2, rested: true }, V.c1] },
      { characters: [V.c3] },
    );
    play(g, ID);
    accept(g);
    expect(canPick(g, at(g, 'p1', 'characters', V.c2))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c3))).toBe(false);
  });
});
