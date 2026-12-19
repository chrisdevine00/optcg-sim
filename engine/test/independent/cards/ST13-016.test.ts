/**
 * ST13-016 Yamato (Character, Yellow, cost 5, 4000, Counter +2000).
 * "[Rush]
 * [On Play] Look at all your Life cards; place 1 at the top of your deck and place the rest back
 * in your Life area in any order."
 * Q&A (ST13 Q12): face-up Life cards go back face-up, face-down ones face-down.
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { atMain, kind, playFromHand, pos } from './helpers-st37-38.ts';
import { canAttackAny, choose } from './kit.ts';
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

const Y = 'ST13-016';
type Life = (string | { card: string; faceUp: boolean })[];

function play(life: Life, deck: string[] = [GORDON, GORDON]) {
  const g = pos({ hand: [Y], deck, life });
  playFromHand(g, Y);
  return g;
}

function putOnDeck(g: ReturnType<typeof play>, card: string) {
  expect(kind(g)).toBe('choose');
  choose(g, [lifeInst(g, card)]);
}

describe('ST13-016 Yamato', () => {
  it('[Rush]: she can attack the turn she is played', () => {
    const g = play([SAI, MARCO, HAJ]);
    putOnDeck(g, SAI);
    orderFirst(g, [MARCO, HAJ]);
    const y = g.find('p1', 'characters', Y);
    expect(queries.card(g.state, y).keywords).toContain('Rush');
    expect(canAttackAny(g, y)).toBe(true);
  });

  it('all my Life cards are looked at: every one of them can be the card placed on the deck', () => {
    const g = play([SAI, MARCO, HAJ]);
    expect(kind(g)).toBe('choose');
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(3);
  });

  it('the chosen Life card goes to the top of the deck and Life drops by one', () => {
    const g = play([SAI, MARCO, HAJ]);
    putOnDeck(g, MARCO);
    orderFirst(g, [HAJ, SAI]);
    expect(deckIds(g)).toEqual([MARCO, GORDON, GORDON]);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('the bottom Life card can be the one placed on the deck', () => {
    const g = play([SAI, MARCO, HAJ]);
    putOnDeck(g, HAJ);
    orderFirst(g, [SAI, MARCO]);
    expect(deckIds(g)[0]).toBe(HAJ);
    expect(lifeOf(g).map(([c]) => c)).toEqual([SAI, MARCO]);
  });

  it('"in any order": the rest are put back in the order the player gives (reversed here)', () => {
    const g = play([SAI, MARCO, HAJ, THATCH]);
    putOnDeck(g, SAI);
    orderFirst(g, [THATCH, HAJ, MARCO]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([THATCH, HAJ, MARCO]);
  });

  it('"in any order": the original order may be kept too', () => {
    const g = play([SAI, MARCO, HAJ, THATCH]);
    putOnDeck(g, THATCH);
    orderFirst(g, [SAI, MARCO, HAJ]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([SAI, MARCO, HAJ]);
  });

  it('Q12: face-up Life cards stay face-up and face-down ones stay face-down when put back', () => {
    const g = play([up(SAI), MARCO, up(HAJ), THATCH]);
    putOnDeck(g, THATCH);
    orderFirst(g, [HAJ, MARCO, SAI]);
    expect(lifeOf(g)).toEqual([
      [HAJ, true],
      [MARCO, false],
      [SAI, true],
    ]);
  });

  it('Q12: the faces follow the cards when the order changes', () => {
    const g = play([up(SAI), MARCO, KING]);
    putOnDeck(g, KING);
    orderFirst(g, [MARCO, SAI]);
    expect(lifeOf(g)).toEqual([
      [MARCO, false],
      [SAI, true],
    ]);
  });

  it('a face-up Life card placed on top of the deck lands there face-down', () => {
    const g = play([up(SAI), MARCO, HAJ]);
    putOnDeck(g, SAI);
    orderFirst(g, [MARCO, HAJ]);
    const top = g.zone('p1', 'deck')[0]!;
    expect(top.card).toBe(SAI);
    expect(top.faceUp).toBe(false);
  });

  it('with a single Life card it goes to the top of the deck and there is nothing to reorder', () => {
    const g = play([SAI]);
    if (kind(g) === 'choose') putOnDeck(g, SAI);
    expect(kind(g)).not.toBe('order');
    expect(lifeOf(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(SAI);
    expect(atMain(g)).toBe(true);
  });

  it('with no Life cards nothing happens', () => {
    const g = play([]);
    expect(atMain(g)).toBe(true);
    expect(deckIds(g)).toEqual([GORDON, GORDON]);
    expect(lifeOf(g)).toEqual([]);
  });

  it('the deck has one more card after the effect and the Character stays on the field', () => {
    const g = play([SAI, MARCO]);
    putOnDeck(g, SAI);
    if (kind(g) === 'order') orderFirst(g, [MARCO]);
    expect(deckIds(g)).toHaveLength(3);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([Y]);
  });
});
