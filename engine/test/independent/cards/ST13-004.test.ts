/**
 * ST13-004 Edward.Newgate (Character, Yellow, cost 6, 7000, Counter +1000).
 * "[On Play] Add 1 card from the top of your deck to the top of your Life cards. Then, look at all
 * your Life cards; place 1 card at the top of your deck and place the rest back in your Life area
 * in any order."
 * Q&A (ST13 Q7): face-up Life cards go back face-up, face-down ones face-down.
 * Q&A (ST13 Q8): a face-up Life card placed on top of the deck is placed face-down.
 */
import { describe, expect, it } from 'vitest';
import { atMain, kind, playFromHand, pos } from './helpers-st37-38.ts';
import { choose } from './kit.ts';
import {
  GORDON,
  HAJ,
  KING,
  MARCO,
  SAI,
  THATCH,
  deckIds,
  lifeInst,
  lifeOf,
  orderFirst,
  up,
} from './helpers-st10-14-ind-g4.ts';

const NG = 'ST13-004';

type Life = (string | { card: string; faceUp: boolean })[];

function play(life: Life, deck: string[] = [THATCH, GORDON, GORDON]) {
  const g = pos({ hand: [NG], deck, life });
  playFromHand(g, NG);
  return g;
}

/** Newgate's second half: pick the Life card (by card id) that goes to the top of the deck. */
function putBack(g: ReturnType<typeof play>, card: string) {
  expect(kind(g)).toBe('choose');
  choose(g, [lifeInst(g, card)]);
}

describe('ST13-004 Edward.Newgate', () => {
  it('the top card of the deck is added to the top of Life: it is among the Life cards offered', () => {
    const g = play([MARCO, SAI, HAJ]);
    expect(kind(g)).toBe('choose');
    // 3 Life + 1 added = 4 offered, one of them the deck top (Thatch)
    expect(
      g
        .zone('p1', 'life')
        .map((c) => c.card)
        .sort(),
    ).toEqual([HAJ, MARCO, SAI, THATCH].sort());
    expect(g.zone('p1', 'life')[0]!.card).toBe(THATCH);
  });

  it('the card added from the deck is face-down', () => {
    const g = play([MARCO, SAI, HAJ]);
    expect(lifeOf(g)[0]).toEqual([THATCH, false]);
  });

  it('net result: Life count is unchanged and the deck count is unchanged', () => {
    const g = play([MARCO, SAI, HAJ]);
    putBack(g, SAI);
    if (kind(g) === 'order') orderFirst(g, [THATCH, MARCO, HAJ]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(deckIds(g)).toHaveLength(3);
  });

  it('placing the card just added back on top of the deck changes nothing', () => {
    const g = play([MARCO, SAI, HAJ]);
    putBack(g, THATCH);
    if (kind(g) === 'order') orderFirst(g, [MARCO, SAI, HAJ]);
    expect(deckIds(g)).toEqual([THATCH, GORDON, GORDON]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([MARCO, SAI, HAJ]);
  });

  it('placing another Life card on top of the deck keeps the added card in Life', () => {
    const g = play([MARCO, SAI, HAJ]);
    putBack(g, SAI);
    orderFirst(g, [HAJ, THATCH, MARCO]);
    expect(deckIds(g)[0]).toBe(SAI);
    expect(deckIds(g)).toHaveLength(3);
    expect(lifeOf(g).map(([c]) => c)).toEqual([HAJ, THATCH, MARCO]);
  });

  it('"in any order": the remaining Life cards can be arranged in any order', () => {
    const g = play([MARCO, SAI, HAJ]);
    putBack(g, THATCH);
    orderFirst(g, [HAJ, SAI, MARCO]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([HAJ, SAI, MARCO]);
  });

  it('Q7: face-up Life cards are put back face-up and face-down ones face-down', () => {
    const g = play([MARCO, up(SAI), HAJ, up(KING)]);
    putBack(g, HAJ);
    orderFirst(g, [KING, THATCH, SAI, MARCO]);
    const byCard = Object.fromEntries(lifeOf(g));
    expect(byCard[SAI]).toBe(true);
    expect(byCard[KING]).toBe(true);
    expect(byCard[MARCO]).toBe(false);
    expect(byCard[THATCH]).toBe(false);
    expect(lifeOf(g).map(([c]) => c)).toEqual([KING, THATCH, SAI, MARCO]);
  });

  it('Q8: a face-up Life card placed on top of the deck is placed face-down', () => {
    const g = play([MARCO, up(SAI), HAJ]);
    putBack(g, SAI);
    orderFirst(g, [THATCH, MARCO, HAJ]);
    const top = g.zone('p1', 'deck')[0]!;
    expect(top.card).toBe(SAI);
    expect(top.faceUp).toBe(false);
    expect(lifeOf(g).every(([, f]) => f === false)).toBe(true);
  });

  it('a face-down Life card placed on top of the deck is face-down too', () => {
    const g = play([MARCO, SAI]);
    putBack(g, MARCO);
    if (kind(g) === 'order') orderFirst(g, [THATCH, SAI]);
    expect(g.zone('p1', 'deck')[0]!.faceUp).toBe(false);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(MARCO);
  });

  it('with no Life cards: the card added is the only one, and it is placed back on top of the deck', () => {
    const g = play([]);
    if (kind(g) === 'choose') putBack(g, THATCH);
    expect(lifeOf(g)).toEqual([]);
    expect(deckIds(g)).toEqual([THATCH, GORDON, GORDON]);
  });

  it('the effect ends at the Main Phase with the Character on the field', () => {
    const g = play([MARCO, SAI, HAJ]);
    putBack(g, HAJ);
    if (kind(g) === 'order') orderFirst(g, [THATCH, MARCO, SAI]);
    expect(atMain(g)).toBe(true);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([NG]);
  });

  it('with one Life card plus the added one, only one is left to put back (no ordering needed)', () => {
    const g = play([MARCO]);
    putBack(g, THATCH);
    expect(kind(g)).not.toBe('order');
    expect(lifeOf(g)).toEqual([[MARCO, false]]);
    expect(deckIds(g)[0]).toBe(THATCH);
  });

  it('with an empty deck nothing is added, and one of the Life cards still goes to the deck', () => {
    const g = play([MARCO, SAI], []);
    if (kind(g) === 'choose') putBack(g, MARCO);
    if (kind(g) === 'order') orderFirst(g, [SAI]);
    expect(deckIds(g)).toEqual([MARCO]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([SAI]);
  });
});
