/**
 * ST05-014 Buena Festa (Character, Purple, cost 1, 0, Counter +2000, {FILM}/{The Pirates Fest}).
 * "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 "FILM" type card other than [Buena Festa]
 *  and add it to your hand. Then, place the rest at the bottom of your deck in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  choices,
  chooseNone,
  deck,
  FILM,
  fillTo,
  hand,
  kind,
  NF,
  playFromHand,
  pos,
  run,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST05-014';
const FILLER = NF.mohji;
// Top 5: non-FILM, FILM, another Buena Festa (FILM, but excluded), FILM, non-FILM. 6th card: a FILM card (not looked at).
const TOP = [NF.p3000, FILM.p3000, U, FILM.p4000, NF.p5000];
const game = (top: string[]) => pos({ hand: [U], deck: fillTo(top, 12, FILLER) });
const cardsOffered = (g: ReturnType<typeof game>) =>
  choices(g)
    .map((i) => g.card(i).card)
    .sort();

describe('ST05-014 Buena Festa', () => {
  it('only FILM cards other than Buena Festa among the top 5 are offered', () => {
    const g = game([...TOP, FILM.p5000]);
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    expect(cardsOffered(g)).toEqual([FILM.p3000, FILM.p4000].sort());
  });

  it('only the top 5 are looked at: a FILM card in 6th place is not offered', () => {
    const g = game([...TOP, FILM.p5000]);
    playFromHand(g, U);
    expect(cardsOffered(g)).not.toContain(FILM.p5000);
  });

  it('the chosen card goes to my hand; the other 4 go to the bottom of the deck', () => {
    const g = game([...TOP, FILM.p5000]);
    playFromHand(g, U);
    run(g, { prefer: [FILM.p4000] });
    expect(hand(g)).toEqual([FILM.p4000]);
    expect(deck(g)).toHaveLength(11);
    expect(deck(g)[0]).toBe(FILM.p5000);
    expect(deck(g).slice(-4).sort()).toEqual([NF.p3000, FILM.p3000, U, NF.p5000].sort());
  });

  it('"up to 1": only 1 card is added although 2 qualify', () => {
    const g = game(TOP);
    playFromHand(g, U);
    run(g, { prefer: [FILM.p3000, FILM.p4000] });
    expect(hand(g)).toHaveLength(1);
  });

  it('"up to 1": may add nothing; all 5 cards go to the bottom', () => {
    const g = game([...TOP, FILM.p5000]);
    playFromHand(g, U);
    chooseNone(g);
    run(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(12);
    expect(deck(g)[0]).toBe(FILM.p5000);
    expect(deck(g).slice(-5).sort()).toEqual([...TOP].sort());
  });

  it('with no qualifying card (only Buena Festa and non-FILM) all 5 go to the bottom', () => {
    const top = [NF.p3000, U, NF.p4000, NF.p5000, NF.p6000];
    const g = game([...top, FILM.p5000]);
    playFromHand(g, U);
    run(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)[0]).toBe(FILM.p5000);
    expect(deck(g).slice(-5).sort()).toEqual([...top].sort());
  });

  it('another [Buena Festa] is never offered, even when it is the only FILM card', () => {
    const g = game([NF.p3000, U, NF.p4000, NF.p5000, NF.p6000]);
    playFromHand(g, U);
    expect(cardsOffered(g)).toEqual([]);
  });

  it('costs 1 DON!! and Buena Festa is on the field', () => {
    const g = game(TOP);
    playFromHand(g, U);
    run(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([U]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });
});
