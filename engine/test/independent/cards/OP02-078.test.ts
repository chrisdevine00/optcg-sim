/**
 * OP02-078 Daifugo (Purple Character, cost 3, 5000, types Animal Kingdom Pirates / SMILE).
 *
 * Card text: "[On Play] DON!! −2 (You may return the specified number of DON!! cards from your field
 * to your DON!! deck.): Play up to 1 [SMILE] type Character card other than [Daifugo] with a cost of
 * 3 or less from your hand."
 *
 * Rules: DON!! −2 is an optional cost. "Up to 1" lets the player play none (CR 8-4-4-1). The card
 * played comes from the hand, is a [SMILE] Character, is not named [Daifugo], and has cost 3 or less.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  accept,
  C,
  choiceCards,
  choose,
  chooseNone,
  decline,
  decisionKind,
  donOf,
  kind,
  mine,
  OP,
  payDon,
  sorted,
} from './helpers-op02-ind-g4.ts';

const ME = OP.daifugo;
/** OP01-108: Purple, cost 4, 5000, type SMILE (it has an [On K.O.], unused here). A cost-4 [SMILE]. */
const SMILE4 = 'OP01-108';

function start(hand: string[] = [OP.smile3], p1 = {}) {
  const g = mine({ hand: [ME, ...hand], ...p1 });
  play(g, g.find('p1', 'hand', ME));
  return g;
}

function pay(g: ReturnType<typeof start>) {
  accept(g);
  payDon(g, 2);
}

describe('OP02-078 Daifugo: [On Play] DON!! −2: play a [SMILE] Character, cost 3 or less, from hand', () => {
  it('plays the chosen cost-3 [SMILE] Character (the boundary) from the hand', () => {
    const g = start();
    pay(g);
    choose(g, [g.find('p1', 'hand', OP.smile3)]);
    expect(sorted(g, 'p1', 'characters')).toEqual([ME, OP.smile3].sort());
    expect(sorted(g, 'p1', 'hand')).toEqual([]);
  });

  it('the Character played this way enters active and costs no DON!!', () => {
    const g = start();
    pay(g);
    choose(g, [g.find('p1', 'hand', OP.smile3)]);
    expect(g.card(g.find('p1', 'characters', OP.smile3)).rested).toBe(false);
    // 3 rested for Daifugo, 2 returned; nothing more spent.
    expect(donOf(g, 'p1')).toMatchObject({ deck: 2, rested: 3, active: 5 });
  });

  it('offers [SMILE] Characters of cost 2 and 3 only: not cost 4, cost 5 or non-[SMILE] cards', () => {
    const g = start([OP.smile3, OP.smile2, SMILE4, OP.smile5, C.c2, C.c1]);
    pay(g);
    expect(choiceCards(g)).toEqual([OP.smile2, OP.smile3].sort());
  });

  it('cannot play another [Daifugo] with the effect', () => {
    const g = start([ME, OP.smile2]);
    pay(g);
    expect(choiceCards(g)).toEqual([OP.smile2]);
  });

  it('"up to 1": at most one card is played even with several valid cards in hand', () => {
    const g = start([OP.smile3, OP.smile2]);
    pay(g);
    choose(g, [g.find('p1', 'hand', OP.smile3)]);
    expect(sorted(g, 'p1', 'hand')).toEqual([OP.smile2]);
    expect(sorted(g, 'p1', 'characters')).toEqual([ME, OP.smile3].sort());
  });

  it('"up to 1": the player may play nothing, and the 2 DON!! stay returned', () => {
    const g = start();
    pay(g);
    chooseNone(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([OP.smile3]);
    expect(donOf(g, 'p1').deck).toBe(2);
  });

  it('declining the cost: no DON!! returned and no card played', () => {
    const g = start();
    decline(g);
    expect(decisionKind(g)).toBe('main');
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(sorted(g, 'p1', 'hand')).toEqual([OP.smile3]);
  });

  it('returns exactly 2 DON!! to the DON!! deck', () => {
    const g = start();
    pay(g);
    const d = donOf(g, 'p1');
    expect(d.deck).toBe(2);
    expect(d.active + d.rested).toBe(8);
  });

  it('with only 3 DON!! (all rested by the cost) DON!! −2 is still payable from rested DON!!', () => {
    const g = start([OP.smile3], { costArea: { active: 3, rested: 0 } });
    expect(kind(g)).toBe('optional');
    accept(g);
    payDon(g, 2, 'costRested');
    expect(donOf(g, 'p1')).toMatchObject({ rested: 1, active: 0, deck: 9 });
    choose(g, [g.find('p1', 'hand', OP.smile3)]);
    expect(sorted(g, 'p1', 'characters')).toEqual([ME, OP.smile3].sort());
  });

  it('with no valid card in hand nothing is played', () => {
    const g = start([C.c2, SMILE4]);
    if (kind(g) === 'optional') accept(g);
    if (kind(g) === 'choose' && donOf(g, 'p1').deck === 0) payDon(g, 2);
    if (kind(g) === 'choose') {
      expect(choiceCards(g)).toEqual([]);
      chooseNone(g);
    }
    expect(sorted(g, 'p1', 'characters')).toEqual([ME]);
  });

  it('with 4 other Characters on the field the played [SMILE] needs a Character trashed', () => {
    const g = start([OP.smile3], { characters: [C.c1, C.c2, C.c3, C.c4] });
    // Daifugo is the 5th Character: a 6th card needs a free slot.
    pay(g);
    choose(g, [g.find('p1', 'hand', OP.smile3)]);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'characters', C.c1)]);
    expect(sorted(g, 'p1', 'characters')).toEqual([ME, OP.smile3, C.c2, C.c3, C.c4].sort());
    expect(sorted(g, 'p1', 'trash')).toEqual([C.c1]);
  });
});
