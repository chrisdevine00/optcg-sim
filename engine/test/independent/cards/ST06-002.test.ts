/**
 * ST06-002 Koby (Black Character, cost 1, 2000, Counter +1000, {Navy}).
 * "[On Play] You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a cost of 0."
 * Official Q&A: can be played with no cards in hand, but then the [On Play] cannot be activated.
 * A cost-0 Character is made with ST06-008 Hina (-4 cost) on a cost-4 Character.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  atMain,
  at,
  chars,
  choose,
  chooseNone,
  decline,
  hand,
  HINA,
  hinaOn,
  kind,
  playFromHand,
  pos,
  trash,
  VN,
  dons,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST06-002';

function game(hand_: string[]) {
  const g = pos({ hand: [HINA, U, ...hand_] }, { characters: [VN.c4, VN.c3] });
  hinaOn(g, at(g, 'p2', 'characters', VN.c4));
  return g;
}

describe('ST06-002 Koby', () => {
  it('[On Play] trash 1 card from hand: K.O.s the opponent Character with cost 0', () => {
    const g = game([VN.c2]);
    playFromHand(g, U);
    accept(g);
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g, 'p2')).toEqual([VN.c4]);
    expect(trash(g)).toEqual([VN.c2]);
    expect(chars(g).sort()).toEqual([HINA, U].sort());
  });

  it('only a cost-0 Character is a legal target (Marco, cost 3, is not offered)', () => {
    const g = game([VN.c2]);
    playFromHand(g, U);
    accept(g);
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    const offered = g
      .legal()
      .flatMap((a) =>
        a.type === 'pick' && typeof a.choice === 'string' ? [g.card(a.choice).card] : [],
      );
    expect(offered).toEqual([VN.c4]);
  });

  it('"You may": declining keeps the card in hand and K.O.s nothing', () => {
    const g = game([VN.c2]);
    playFromHand(g, U);
    decline(g);
    expect(hand(g)).toEqual([VN.c2]);
    expect(trash(g)).toEqual([]);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(atMain(g)).toBe(true);
  });

  it('Q&A: can be played with no cards in hand, but the [On Play] is not activated', () => {
    const g = game([]);
    playFromHand(g, U);
    expect(chars(g)).toContain(U);
    // the engine may show the unpayable "you may" or skip it; either way it cannot be accepted
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('"up to 1": the trashed card is paid, K.O. may be skipped', () => {
    const g = game([VN.c2]);
    playFromHand(g, U);
    accept(g);
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    chooseNone(g);
    expect(trash(g)).toEqual([VN.c2]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('the cost is exactly 1 trashed card (the other hand card stays)', () => {
    const g = game([VN.c2, VN.c1]);
    playFromHand(g, U);
    accept(g);
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(hand(g)).toEqual([VN.c1]);
    expect(trash(g)).toEqual([VN.c2]);
  });

  it('Koby costs 1 DON!! to play', () => {
    const g = game([VN.c2]);
    const before = dons(g, 'p1').rested;
    playFromHand(g, U);
    expect(dons(g, 'p1').rested - before).toBe(1);
  });

  it('with no cost-0 Character, the K.O. finds no target and nothing is removed', () => {
    const g = pos({ hand: [U, VN.c2] }, { characters: [VN.c1, VN.c3] });
    playFromHand(g, U);
    if (kind(g) === 'optional') accept(g);
    if (kind(g) === 'choose') {
      choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    }
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });
});
