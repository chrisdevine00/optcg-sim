/**
 * OP06-013 Monkey.D.Luffy (Red Character, cost 2, 3000, Counter +1000, {FILM}/{Straw Hat Crew}).
 * "[On Play] Look at 3 cards from the top of your deck; reveal up to 1 "FILM" type card and add it
 * to your hand. Then, place the rest at the bottom of your deck in any order."
 * "[Trigger] Activate this card's [On Play] effect."
 * QA-OP06 Q: activating the [Trigger] does not play this card onto the field.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  choose,
  chooseNone,
  deck,
  endBattle,
  FILM,
  hand,
  kind,
  NF,
  offered,
  passBlock,
  playFromHand,
  pos,
  run,
  trash,
} from './helpers-op06-ind-g1.ts';

const LUFFY = 'OP06-013';
const PAD = NF.mohji;

function game(top: string[]) {
  return pos({ hand: [LUFFY], deck: [...top, ...Array(7).fill(PAD)] });
}

describe('OP06-013 Monkey.D.Luffy', () => {
  it('[On Play]: only FILM cards among the top 3 are offered', () => {
    const g = game([FILM.p3000, NF.p3000, FILM.p5000]);
    playFromHand(g, LUFFY);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([FILM.p3000, FILM.p5000].sort());
  });

  it('adds the chosen FILM card to hand and puts the other 2 at the bottom of the deck', () => {
    const g = game([FILM.p3000, NF.p3000, FILM.p5000]);
    playFromHand(g, LUFFY);
    choose(g, [at(g, 'p1', 'deck', FILM.p5000)]);
    run(g);
    expect(hand(g)).toEqual([FILM.p5000]);
    expect(deck(g)).toHaveLength(9);
    expect(deck(g)[0]).toBe(PAD);
    expect(deck(g).slice(-2).sort()).toEqual([FILM.p3000, NF.p3000].sort());
  });

  it('"up to 1": may take nothing, then all 3 go to the bottom', () => {
    const g = game([FILM.p3000, NF.p3000, FILM.p5000]);
    playFromHand(g, LUFFY);
    chooseNone(g);
    run(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(10);
    expect(deck(g).slice(-3).sort()).toEqual([FILM.p3000, NF.p3000, FILM.p5000].sort());
  });

  it('"up to 1": with two FILM cards only one can be added', () => {
    const g = game([FILM.p3000, FILM.p5000, FILM.p6000]);
    playFromHand(g, LUFFY);
    choose(g, [at(g, 'p1', 'deck', FILM.p3000)]);
    run(g);
    expect(hand(g)).toEqual([FILM.p3000]);
    expect(deck(g).slice(-2).sort()).toEqual([FILM.p5000, FILM.p6000].sort());
  });

  it('with no FILM card in the top 3 nothing is added and all 3 go to the bottom', () => {
    const g = game([NF.p3000, NF.p4000, NF.p5000]);
    playFromHand(g, LUFFY);
    run(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)[0]).toBe(PAD);
    expect(deck(g).slice(-3).sort()).toEqual([NF.p3000, NF.p4000, NF.p5000].sort());
  });

  it('only the top 3 are looked at: a FILM card in 4th place is not offered', () => {
    const g = game([NF.p3000, NF.p4000, NF.p5000, FILM.p3000]);
    playFromHand(g, LUFFY);
    if (kind(g) === 'choose') expect(offered(g)).toEqual([]);
    run(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)[0]).toBe(FILM.p3000);
  });

  it('the played Luffy himself stays on the field', () => {
    const g = game([FILM.p3000, NF.p3000, NF.p4000]);
    playFromHand(g, LUFFY);
    run(g, { prefer: [FILM.p3000] });
    expect(chars(g)).toEqual([LUFFY]);
  });

  it('[Trigger]: activates the [On Play] effect from the Life area (QA: the card is not played)', () => {
    const g = pos(
      {
        life: [LUFFY, NF.mohji, NF.mohji],
        deck: [FILM.p3000, NF.p3000, NF.p4000, ...Array(7).fill(PAD)],
      },
      { characters: [NF.p5000] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', NF.p5000), g.leader('p1'));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    run(g, { who: 'p1', prefer: [FILM.p3000] });
    expect(hand(g)).toEqual([FILM.p3000]);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([LUFFY]);
    void endBattle;
  });

  it('[Trigger] declined: the Luffy goes to hand as ordinary damage and nothing is looked at', () => {
    const g = pos(
      {
        life: [LUFFY, NF.mohji, NF.mohji],
        deck: [FILM.p3000, NF.p3000, NF.p4000, ...Array(7).fill(PAD)],
      },
      { characters: [NF.p5000] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', NF.p5000), g.leader('p1'));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([LUFFY]);
    expect(deck(g)[0]).toBe(FILM.p3000);
  });
});
