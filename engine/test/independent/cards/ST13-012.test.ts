/**
 * ST13-012 Makino (cost 1, 0 power, Counter +2000).
 * "[On Play] You may add 1 card from the top or bottom of your Life cards to your hand: Look at
 * all of your Life cards and place them back in your Life area in any order."
 * Q&A (ST13 Q11): face-up Life cards go back face-up, face-down ones face-down.
 */
import { describe, expect, it } from 'vitest';
import { act, atMain, hand, kind, playFromHand, pos } from './helpers-st37-38.ts';
import { chooseOption, lifeOf, orderFirst, up } from './helpers-st10-14-ind-g3.ts';

const MK = 'ST13-012';
// Four distinct cards, top first: Sai, Marco (face-up), Hajrudin, Kingdew.
const SAI = 'OP01-012';
const MARCO = 'OP01-023';
const HAJ = 'OP01-018';
const KING = 'OP02-006';

function play(
  life = [SAI, up(MARCO), HAJ, KING] as (string | { card: string; faceUp: boolean })[],
) {
  const g = pos({ hand: [MK], life });
  playFromHand(g, MK);
  return g;
}

function pay(g: ReturnType<typeof play>, where: 'top' | 'bottom') {
  expect(kind(g)).toBe('optional');
  act(g, { type: 'optional', accept: true });
  chooseOption(g, where);
}

describe('ST13-012 Makino', () => {
  it('top: the top Life card goes to hand, then all remaining Life cards are reordered', () => {
    const g = play();
    pay(g, 'top');
    expect(hand(g)).toEqual([SAI]);
    expect(kind(g)).toBe('order');
    orderFirst(g, [KING, HAJ, MARCO]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([KING, HAJ, MARCO]);
    expect(atMain(g)).toBe(true);
  });

  it('bottom: the bottom Life card goes to hand instead', () => {
    const g = play();
    pay(g, 'bottom');
    expect(hand(g)).toEqual([KING]);
    orderFirst(g, [HAJ, MARCO, SAI]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([HAJ, MARCO, SAI]);
  });

  it('"any order": the original order may also be kept, or reversed', () => {
    const g = play();
    pay(g, 'top');
    orderFirst(g, [MARCO, HAJ, KING]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([MARCO, HAJ, KING]);
    const g2 = play();
    pay(g2, 'top');
    orderFirst(g2, [KING, HAJ, MARCO]);
    expect(lifeOf(g2).map(([c]) => c)).toEqual([KING, HAJ, MARCO]);
  });

  it('Q11: a face-up Life card is placed back face-up, face-down cards stay face-down', () => {
    const g = play();
    pay(g, 'top');
    orderFirst(g, [KING, MARCO, HAJ]);
    const byCard = Object.fromEntries(lifeOf(g));
    expect(byCard[MARCO]).toBe(true);
    expect(byCard[KING]).toBe(false);
    expect(byCard[HAJ]).toBe(false);
  });

  it('Q11: the faces follow the cards, not the positions, when the order changes', () => {
    const g = play();
    pay(g, 'top');
    orderFirst(g, [MARCO, KING, HAJ]);
    expect(lifeOf(g)).toEqual([
      [MARCO, true],
      [KING, false],
      [HAJ, false],
    ]);
  });

  it('taking a face-up card as the cost: it goes to hand, the rest keep their faces', () => {
    const g = play([up(SAI), MARCO, up(HAJ)]);
    pay(g, 'top');
    expect(hand(g)).toEqual([SAI]);
    orderFirst(g, [HAJ, MARCO]);
    expect(lifeOf(g)).toEqual([
      [HAJ, true],
      [MARCO, false],
    ]);
  });

  it('"you may": declining the cost adds nothing to hand and does not reorder', () => {
    const g = play();
    expect(kind(g)).toBe('optional');
    act(g, { type: 'optional', accept: false });
    expect(hand(g)).toEqual([]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([SAI, MARCO, HAJ, KING]);
    expect(atMain(g)).toBe(true);
  });

  it('the cost reduces Life by one: 4 Life becomes 3', () => {
    const g = play();
    pay(g, 'top');
    orderFirst(g, [MARCO, HAJ, KING]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('with no Life cards the cost cannot be paid: no card is added and nothing is reordered', () => {
    const g = pos({ hand: [MK], life: [] });
    playFromHand(g, MK);
    if (kind(g) === 'optional' && g.legal().some((a) => a.type === 'optional' && a.accept)) {
      act(g, { type: 'optional', accept: true });
    } else if (kind(g) === 'optional') {
      act(g, { type: 'optional', accept: false });
    }
    expect(hand(g)).toEqual([]);
    expect(lifeOf(g)).toEqual([]);
  });
});
