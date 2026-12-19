/**
 * OP04-112 Yamato (Yellow Character, cost 9, 9000, no Counter, {Land of Wano}, <Strike>).
 * "[On Play] K.O. up to 1 of your opponent's Characters with a cost equal to or less than the total
 * of your and your opponent's Life cards. Then, if you have 1 or less Life cards, add up to 1 card
 * from the top of your deck to the top of your Life cards."
 * No official Q&A names this card.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  choices,
  choose,
  chooseNone,
  deck,
  kind,
  lifeCards,
  mine,
  no,
  trash,
  V,
  yes,
} from './helpers-op04-ind-g5.ts';

const YAMATO = 'OP04-112';
const TOP = V.c7;
const DECK = [TOP, ...Array<string>(14).fill(V.gordon)];
const L = (n: number) => Array<string>(n).fill(V.sunny);

function setup(p1life: number, p2life: number, p2chars: string[]) {
  const g = mine(
    { hand: [YAMATO], life: L(p1life), deck: DECK },
    { characters: p2chars, life: L(p2life) },
  );
  play(g, g.find('p1', 'hand', YAMATO));
  return g;
}

describe('OP04-112 Yamato: [On Play] K.O. cost <= total Life; then at 1 or less Life add the top deck card to Life', () => {
  it('limit = my Life + their Life: with 2 + 3 = 5, cost 5 is offered, cost 6 is not', () => {
    const g = setup(2, 3, [V.c5, V.c6, V.c4]);
    expect(kind(g)).toBe('choose');
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([V.c4, V.c5].sort());
  });

  it('K.O.s the chosen Character (to the opponent’s trash)', () => {
    const g = setup(2, 3, [V.c5, V.c3]);
    choose(g, [g.find('p2', 'characters', V.c5)]);
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(trash(g, 'p2')).toEqual([V.c5]);
  });

  it('4 + 4 = 8 allows a cost-7 Character', () => {
    const g = setup(4, 4, [V.c7]);
    choose(g, [g.find('p2', 'characters', V.c7)]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('with 1 + 0 = 1 only cost 1 or less may be K.O.’d', () => {
    const g = setup(1, 0, [V.c1, V.c2]);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([V.c1]);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = setup(2, 3, [V.c3]);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('only one Character is K.O.’d', () => {
    const g = setup(3, 3, [V.c1, V.c2, V.c3]);
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('then, with 1 Life: the top card of the deck becomes my top Life card', () => {
    const g = setup(1, 3, [V.c3]);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    yes(g);
    expect(lifeCards(g)).toEqual([TOP, V.sunny]);
    expect(deck(g)).toHaveLength(14);
  });

  it('then, with 0 Life: also adds the top card (0 is "1 or less")', () => {
    const g = setup(0, 3, [V.c3]);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    yes(g);
    expect(lifeCards(g)).toEqual([TOP]);
  });

  it('then, with 2 Life: nothing is added', () => {
    const g = setup(2, 3, [V.c3]);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(lifeCards(g)).toEqual([V.sunny, V.sunny]);
    expect(deck(g)).toHaveLength(15);
  });

  it('"up to 1": at 1 Life the add may be declined, nothing changes', () => {
    const g = setup(1, 3, [V.c3]);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    no(g);
    expect(lifeCards(g)).toEqual([V.sunny]);
    expect(deck(g)).toHaveLength(15);
    expect(kind(g)).toBe('main');
  });

  it('the "then" part still happens when no Character was K.O.’d (at 1 Life)', () => {
    const g = setup(1, 3, [V.c3]);
    chooseNone(g);
    yes(g);
    expect(lifeCards(g)).toEqual([TOP, V.sunny]);
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });
});
