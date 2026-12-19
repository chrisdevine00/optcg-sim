/**
 * OP05-056 X.Barrels (Character, Blue, cost 2, 2000, Counter +1000, Former Navy).
 *
 * Card text: "[On Play] You may place 1 of your Characters other than this Character at the bottom
 * of your deck: Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  charsOf,
  choose,
  choiceCards,
  choices,
  decline,
  deckOf,
  handOf,
  kind,
  LD,
  mine,
  offered,
  playCard,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-056';

function game(mineChars: string[], oppChars: string[] = []): TestGame {
  const g = mine(
    LD.kid,
    { hand: [ME], characters: mineChars, deck: [V.c5, ...Array(14).fill(V.filler)] },
    { characters: oppChars },
  );
  playCard(g, ME);
  return g;
}
/** Say yes and pay the cost with `card`. */
function use(g: TestGame, card: string) {
  expect(offered(g, 'p1')).toBe(true);
  const inst = g.find('p1', 'characters', card);
  accept(g);
  if (kind(g) === 'choose') choose(g, [inst]);
}

describe('OP05-056 X.Barrels: [On Play] you may place 1 other Character at the bottom of your deck: draw 1', () => {
  it('happy path: my other Character goes to the bottom of my deck and I draw 1 card', () => {
    const g = game([V.c3]);
    use(g, V.c3);
    expect(charsOf(g)).toEqual([ME]);
    expect(deckOf(g)).toHaveLength(15);
    expect(deckOf(g)[14]).toBe(V.c3);
    expect(handOf(g)).toEqual([V.c5]);
  });

  it('"you may": declining places nothing and draws nothing', () => {
    const g = game([V.c3]);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(charsOf(g)).toEqual([ME, V.c3].sort());
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)[0]).toBe(V.c5);
  });

  it('Barrels cannot place himself: only my other Characters are offered', () => {
    const g = game([V.c3, V.c4]);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    if (kind(g) === 'choose') expect(choiceCards(g)).toEqual([V.c3, V.c4].sort());
  });

  it('with no other Character of mine, the cost cannot be paid: no draw', () => {
    const g = game([]);
    expect(offered(g, 'p1')).toBe(false);
    expect(handOf(g)).toEqual([]);
    expect(charsOf(g)).toEqual([ME]);
  });

  it('the opponent’s Characters are not an allowed cost ("your Characters")', () => {
    const g = game([V.c3], [V.c2]);
    accept(g);
    if (kind(g) === 'choose') expect(choiceCards(g)).toEqual([V.c3]);
    expect(choices(g)).not.toContain(g.find('p2', 'characters', V.c2));
  });

  it('with two other Characters I choose which one is placed', () => {
    const g = game([V.c3, V.c4]);
    accept(g);
    choose(g, [g.find('p1', 'characters', V.c4)]);
    expect(charsOf(g)).toEqual([ME, V.c3].sort());
    expect(deckOf(g)[deckOf(g).length - 1]).toBe(V.c4);
  });

  it('the draw happens after the cost: the drawn card is the old top card, not the placed one', () => {
    const g = game([V.c3]);
    use(g, V.c3);
    expect(handOf(g)).toEqual([V.c5]);
    expect(deckOf(g)).not.toContain(V.c5);
  });

  it('exactly 1 card is drawn', () => {
    const g = game([V.c3, V.c4]);
    use(g, V.c3);
    expect(handOf(g)).toHaveLength(1);
  });

  it('a rested Character can be the cost too', () => {
    const g = mine(LD.kid, {
      hand: [ME],
      characters: [{ card: V.c3, rested: true }],
      deck: [V.c5, ...Array(14).fill(V.filler)],
    });
    playCard(g, ME);
    use(g, V.c3);
    expect(handOf(g)).toEqual([V.c5]);
  });
});
