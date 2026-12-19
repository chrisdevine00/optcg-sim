/**
 * OP01-041 Kouzuki Momonosuke (Green Character, cost 1, 0, Counter +1000, Slash, {Land of Wano}/{Kouzuki Clan}).
 * "[Activate: Main] (1) (You may rest the specified number of DON!! cards in your cost area) You may rest this
 * Character: Look at 5 cards from the top of your deck; reveal up to 1 "Land of Wano" type card and add it to
 * your hand. Then, place the rest at the bottom of your deck in any order."
 * Official Q&A: can be activated on the turn it is played; can add a non-green {Land of Wano} card; with no
 * card to add, all looked-at cards go to the bottom in any order.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  cardsOf,
  choices,
  chooseNone,
  deck,
  donOf,
  fillTo,
  hand,
  kind,
  NF,
  pos,
  restedOf,
  run,
  SC1,
} from './helpers-op01-ind-g2.ts';

const M = 'OP01-041';
const FILLER = 'ST05-007';

// Top 5: Sai, Komachiyo (red Land of Wano), Marco, Otsuru (green Land of Wano), Hajrudin.
const TOP = [SC1.c2, SC1.wanoRed, SC1.c3, SC1.wano1, SC1.c4];

function start(top: string[], mom: string | object = M) {
  const g = pos({ characters: [mom as never], deck: fillTo(top, 10, FILLER) });
  activate(g, at(g, 'p1', 'characters', M));
  return g;
}

describe('OP01-041 Kouzuki Momonosuke', () => {
  it('only "Land of Wano" cards among the top 5 are offered (red and green alike)', () => {
    const g = start([...TOP, SC1.wano3]);
    expect(kind(g)).toBe('choose');
    expect(cardsOf(g, choices(g))).toEqual([SC1.wanoRed, SC1.wano1].sort());
  });

  it('only the top 5 are looked at: a 6th-card Land of Wano Character is not offered', () => {
    const g = start([...TOP, SC1.wano3]);
    expect(cardsOf(g, choices(g))).not.toContain(SC1.wano3);
  });

  it('adds the chosen card to my hand; the other 4 go to the bottom of the deck', () => {
    const g = start([...TOP, SC1.wano3]);
    run(g, { prefer: [SC1.wano1] });
    expect(hand(g)).toEqual([SC1.wano1]);
    expect(deck(g)).toHaveLength(9);
    expect(deck(g)[0]).toBe(SC1.wano3);
    expect(deck(g).slice(-4).sort()).toEqual([SC1.c2, SC1.wanoRed, SC1.c3, SC1.c4].sort());
  });

  it('Q&A: a non-green {Land of Wano} card can be added (red Komachiyo)', () => {
    const g = start(TOP);
    run(g, { prefer: [SC1.wanoRed] });
    expect(hand(g)).toEqual([SC1.wanoRed]);
  });

  it('"up to 1": only one card is added even when two qualify', () => {
    const g = start(TOP);
    run(g, { prefer: [SC1.wanoRed, SC1.wano1] });
    expect(hand(g)).toHaveLength(1);
  });

  it('"up to 1": may add nothing; all 5 go to the bottom', () => {
    const g = start(TOP);
    chooseNone(g);
    run(g, {});
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(10);
    expect(deck(g).slice(-5).sort()).toEqual([...TOP].sort());
  });

  it('Q&A: with no Land of Wano card among the 5, all 5 go to the bottom in any order and the rest moves up', () => {
    const g = start([SC1.c2, SC1.c3, SC1.c4, NF.p3000, NF.p5000, SC1.wano3]);
    run(g, {});
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(10);
    expect(deck(g)[0]).toBe(SC1.wano3);
  });

  it('costs 1 DON!! and rests Momonosuke itself', () => {
    const g = start(TOP);
    run(g, { prefer: [SC1.wano1] });
    expect(donOf(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
    expect(restedOf(g, at(g, 'p1', 'characters', M))).toBe(true);
  });

  it('Q&A: can be activated on the turn it is played', () => {
    const g = start(TOP, { card: M, playedThisTurn: true });
    run(g, { prefer: [SC1.wano1] });
    expect(hand(g)).toEqual([SC1.wano1]);
  });

  it('cannot be activated while Momonosuke is rested', () => {
    const g = pos({ characters: [{ card: M, rested: true }], deck: fillTo(TOP, 10, FILLER) });
    expect(canActivate(g, at(g, 'p1', 'characters', M))).toBe(false);
  });

  it('cannot be activated with no active DON!! to pay the (1)', () => {
    const g = pos({
      characters: [M],
      deck: fillTo(TOP, 10, FILLER),
      costArea: { active: 0, rested: 10 },
    });
    expect(canActivate(g, at(g, 'p1', 'characters', M))).toBe(false);
  });
});
