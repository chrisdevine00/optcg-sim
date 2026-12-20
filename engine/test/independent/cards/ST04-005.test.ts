/**
 * ST04-005 Queen (Character, Purple, cost 5, 6000, Counter +1000, {Animal Kingdom Pirates}).
 * "[Blocker] [On Play] DON!! −1: Draw 2 cards and trash 1 card from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  blockers,
  blockWith,
  choices,
  choose,
  decline,
  donOf,
  FILM,
  hand,
  kind,
  NF,
  payCost,
  playFromHand,
  pos,
  restedOf,
  theyAttack,
  trash,
  VN,
  lifeCount,
  deck,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST04-005';
const DECK = [FILM.p3000, FILM.p4000, NF.p5000, NF.p5000, NF.p5000, NF.p5000];

describe('ST04-005 Queen', () => {
  it('[Blocker]: redirects an attack on the Leader to Queen, Queen survives (6000 vs 5000)', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(lifeCount(g, 'p1')).toBe(3);
    expect(at(g, 'p1', 'characters', U)).toBeTruthy();
    expect(restedOf(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it('a rested Queen cannot block', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c3] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('[On Play]: pay DON!! −1, draw 2, then trash 1 card from hand (net +1 card)', () => {
    const g = pos({ hand: [U, NF.p3000], deck: DECK });
    playFromHand(g, U);
    payCost(g, 1);
    expect(hand(g).sort()).toEqual([NF.p3000, FILM.p3000, FILM.p4000].sort());
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', NF.p3000)]);
    expect(hand(g).sort()).toEqual([FILM.p3000, FILM.p4000].sort());
    expect(trash(g)).toEqual([NF.p3000]);
    expect(deck(g)).toHaveLength(4);
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('the trash may be one of the cards just drawn; exactly 1 card is trashed', () => {
    const g = pos({ hand: [U], deck: DECK });
    playFromHand(g, U);
    payCost(g, 1);
    expect(choices(g)).toHaveLength(2);
    choose(g, [at(g, 'p1', 'hand', FILM.p3000)]);
    expect(trash(g)).toEqual([FILM.p3000]);
    expect(hand(g)).toEqual([FILM.p4000]);
  });

  it('the trashed card must come from the hand (offered cards are the hand cards)', () => {
    const g = pos({ hand: [U, NF.p4000], deck: DECK });
    playFromHand(g, U);
    payCost(g, 1);
    const offeredIds = choices(g)
      .map((i) => g.card(i).card)
      .sort();
    expect(offeredIds).toEqual([NF.p4000, FILM.p3000, FILM.p4000].sort());
  });

  it('the DON!! cost may be declined: nothing is drawn or trashed', () => {
    const g = pos({ hand: [U, NF.p3000], deck: DECK });
    playFromHand(g, U);
    decline(g);
    expect(hand(g)).toEqual([NF.p3000]);
    expect(deck(g)).toHaveLength(6);
    expect(trash(g)).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(0);
  });
});
