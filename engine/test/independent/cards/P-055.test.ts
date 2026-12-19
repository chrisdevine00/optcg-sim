/**
 * P-055 Monkey.D.Luffy (Blue Character, cost 4, 5000, Counter +1000 per the official list).
 * Card text: "[On Play] You may trash 2 cards from your hand: Your opponent places 1 of their
 * Characters at the bottom of the owner's deck."
 * Q&A (qa_promotion-cards): Q25 the opponent chooses which of their Characters goes to the bottom;
 * Q26 the 2 cards can still be trashed when the opponent has no Characters (nothing else happens).
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  C,
  choose,
  chooseNone,
  decision,
  decline,
  inst,
  kind,
  LD,
  myTurn,
  offered,
  playFromHand,
  side,
  times,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-055';

function play(hand: string[], oppChars: string[], myChars: string[] = []) {
  const g = myTurn(
    side(LD.luffy, C.gordon, {
      hand: [ME, ...hand],
      characters: myChars,
      costArea: { active: 5, rested: 0 },
    }),
    side(LD.kaido, C.mohji, { characters: oppChars }),
  );
  playFromHand(g, ME);
  return g;
}
type G = ReturnType<typeof play>;
const oppChars = (g: G) =>
  g
    .zone('p2', 'characters')
    .map((c) => c.card)
    .sort();
const myTrash = (g: G) =>
  g
    .zone('p1', 'trash')
    .map((c) => c.card)
    .sort();
const oppDeck = (g: G) => g.zone('p2', 'deck').map((c) => c.card);

/** Accept the "you may", trash the two named hand cards. */
function payTrash(g: G, a: string, b: string) {
  accept(g);
  const first = g.find('p1', 'hand', a);
  const second = g.find('p1', 'hand', b, a === b ? 1 : 0);
  choose(g, [first, second]);
}

describe('P-055 Monkey.D.Luffy [On Play]: trash 2 from hand: opponent places 1 Character at the bottom of their deck', () => {
  it("Q25: the opponent chooses, and the Character goes to the bottom of the owner's deck", () => {
    const g = play([C.c2, C.c3], [C.c4, C.c5]);
    payTrash(g, C.c2, C.c3);
    expect(decision(g)?.player).toBe('p2');
    choose(g, [inst(g, 'p2', 'characters', C.c5)]);
    expect(oppChars(g)).toEqual([C.c4]);
    expect(oppDeck(g)).toHaveLength(16);
    expect(oppDeck(g).at(-1)).toBe(C.c5);
    expect(g.zone('p2', 'hand')).toHaveLength(0);
    expect(g.zone('p2', 'trash')).toHaveLength(0);
  });

  it('the 2 trashed cards go to my trash (the cost)', () => {
    const g = play([C.c2, C.c3, C.c4], [C.c5]);
    payTrash(g, C.c2, C.c3);
    if (kind(g) === 'choose') choose(g, [inst(g, 'p2', 'characters', C.c5)]);
    expect(myTrash(g)).toEqual([C.c2, C.c3].sort());
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.c4]);
  });

  it('the cost is exactly 2 cards: 3 cards in hand leaves 1', () => {
    const g = play([C.c2, C.c3, C.c4], [C.c5]);
    payTrash(g, C.c2, C.c4);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('the opponent may choose any of their Characters, whatever the cost', () => {
    const g = play([C.c2, C.c3], [C.sunny, C.c8]);
    payTrash(g, C.c2, C.c3);
    const picks = g.legal().filter((a) => a.type === 'pick');
    expect(picks).toHaveLength(2);
  });

  it('only 1 Character is placed, even if the opponent has three', () => {
    const g = play([C.c2, C.c3], [C.c4, C.c5, C.c6]);
    payTrash(g, C.c2, C.c3);
    choose(g, [inst(g, 'p2', 'characters', C.c4)]);
    expect(oppChars(g)).toHaveLength(2);
  });

  it('Q26: with no opposing Characters the 2 cards can still be trashed and nothing else happens', () => {
    const g = play([C.c2, C.c3], []);
    expect(offered(g, 'p1')).toBe(true);
    payTrash(g, C.c2, C.c3);
    expect(myTrash(g)).toEqual([C.c2, C.c3].sort());
    expect(kind(g)).toBe('main');
    expect(oppDeck(g)).toHaveLength(15);
  });

  it('"You may": declining trashes nothing and the opponent loses no Character', () => {
    const g = play([C.c2, C.c3], [C.c4]);
    decline(g);
    expect(myTrash(g)).toEqual([]);
    expect(oppChars(g)).toEqual([C.c4]);
  });

  it('with fewer than 2 cards in hand the cost cannot be paid: not offered', () => {
    const g = play([C.c2], [C.c4]);
    expect(offered(g, 'p1')).toBe(false);
    expect(oppChars(g)).toEqual([C.c4]);
  });

  it('my own Characters are not affected', () => {
    const g = play([C.c2, C.c3], [C.c4], [C.c5]);
    payTrash(g, C.c2, C.c3);
    if (kind(g) === 'choose') choose(g, [inst(g, 'p2', 'characters', C.c4)]);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.c5, ME].sort());
  });

  it('its printed Counter is +1000 (official card list override)', () => {
    const g = myTurn(side(LD.luffy, C.gordon, { hand: [ME] }), side(LD.kaido, C.mohji));
    expect(g.card(g.find('p1', 'hand', ME)).counter).toBe(1000);
    void chooseNone;
    void times;
  });
});
