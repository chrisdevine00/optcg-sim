/**
 * EB01-056 Charlotte Flampe (Character, Yellow, cost 1, 1000, Counter +2000, {Special}, {Big Mom Pirates}).
 * "[On Play] You may add 1 card from the top or bottom of your Life cards to your hand: Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  chars,
  decline,
  deckCount,
  deckTop,
  game,
  hand,
  kind,
  LD,
  life,
  optionChoices,
  play,
  trash,
  VN,
  yesIfAsked,
} from './helpers-eb01-ind-g2.ts';

const F = 'EB01-056';
const LIFE = [VN.c3, VN.c4, VN.c5, VN.c6]; // top first

function flampe(p1: Record<string, unknown> = {}) {
  const g = game(LD.yamato, {
    hand: [F],
    life: LIFE,
    deck: [VN.c1, VN.c2, VN.mohji, VN.mohji],
    ...p1,
  });
  play(g, g.find('p1', 'hand', F));
  return g;
}

function pickPosition(g: ReturnType<typeof flampe>, where: 'top' | 'bottom') {
  expect(kind(g)).toBe('choose');
  expect(optionChoices(g).sort()).toEqual(['bottom', 'top']);
  act(g, { type: 'pick', choice: { option: where } });
}

describe('EB01-056 Charlotte Flampe', () => {
  it('[On Play]: the top Life card goes to the hand, then draw 1', () => {
    const g = flampe();
    expect(yesIfAsked(g)).toBe(true);
    pickPosition(g, 'top');
    expect(hand(g)).toEqual([VN.c1, VN.c3].sort());
    expect(life(g)).toEqual([VN.c4, VN.c5, VN.c6]);
    expect(deckCount(g)).toBe(3);
  });

  it('[On Play]: the bottom Life card goes to the hand, then draw 1', () => {
    const g = flampe();
    yesIfAsked(g);
    pickPosition(g, 'bottom');
    expect(hand(g)).toEqual([VN.c1, VN.c6].sort());
    expect(life(g)).toEqual([VN.c3, VN.c4, VN.c5]);
  });

  it('draws exactly 1 card (the top of the deck)', () => {
    const g = flampe();
    yesIfAsked(g);
    pickPosition(g, 'top');
    expect(hand(g)).toContain(VN.c1);
    expect(deckTop(g)).toBe(VN.c2);
  });

  it('"You may": declining adds no Life card and draws nothing', () => {
    const g = flampe();
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(hand(g)).toEqual([]);
    expect(life(g)).toHaveLength(4);
    expect(deckCount(g)).toBe(4);
  });

  it('with no Life cards the cost cannot be paid: no draw', () => {
    const g = flampe({ life: [] });
    if (yesIfAsked(g) && kind(g) === 'choose') act(g, { type: 'done' });
    expect(hand(g)).toEqual([]);
    expect(deckCount(g)).toBe(4);
  });

  it('with exactly 1 Life card top and bottom are the same card: it is added and 1 card drawn', () => {
    const g = flampe({ life: [VN.c3] });
    yesIfAsked(g);
    if (kind(g) === 'choose') act(g, { type: 'pick', choice: { option: 'top' } });
    expect(hand(g)).toEqual([VN.c1, VN.c3].sort());
    expect(life(g)).toEqual([]);
  });

  it('a [Trigger] Life card added to the hand this way does not activate (it is not damage)', () => {
    const g = flampe({ life: ['OP01-104', VN.c4, VN.c5] });
    yesIfAsked(g);
    pickPosition(g, 'top');
    expect(hand(g)).toContain('OP01-104');
    expect(chars(g)).toEqual([F]);
    expect(kind(g)).toBe('main');
  });

  it('is a 1000 power Character played to the field', () => {
    const g = flampe();
    expect(g.power(g.find('p1', 'characters', F))).toBe(1000);
    expect(trash(g)).toEqual([]);
  });

  it('the Life card added is not trashed: the Life shrinks by exactly 1', () => {
    const g = flampe();
    yesIfAsked(g);
    pickPosition(g, 'top');
    expect(trash(g)).toEqual([]);
    expect(life(g)).toHaveLength(3);
  });
});
