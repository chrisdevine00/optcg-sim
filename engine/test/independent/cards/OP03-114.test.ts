/**
 * OP03-114 Charlotte Linlin (Yellow Character, cost 10, 12000, no Counter, <Special>,
 * {The Four Emperors}/{Big Mom Pirates}).
 * "[On Play] If your Leader has the {Big Mom Pirates} type, add up to 1 card from the top of your
 *  deck to the top of your Life cards. Then, trash up to 1 card from the top of your opponent's Life cards."
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { count, deck, drive, hand, lifeCards, LD, mine, trash, V } from './helpers-op03-ind-g5.ts';

const LIN = 'OP03-114';
const TOP = V.sunny;
const MINE = [V.komachiyo, V.c2];
const THEIRS = [V.c3, V.c4, V.c5];

function game(leader: string = LD.linlin, p2: object = {}) {
  const g = mine(
    { hand: [LIN], life: MINE, deck: [TOP, ...Array(14).fill(V.gordon)] },
    { life: THEIRS, ...p2 },
    leader,
  );
  play(g, g.find('p1', 'hand', LIN));
  drive(g, 'p1');
  return g;
}

describe('OP03-114 Charlotte Linlin: [On Play] Big Mom Pirates Leader: deck top to Life, trash opponent’s top Life', () => {
  it('Big Mom Pirates Leader: the deck top is added to the top of your Life', () => {
    const g = game();
    expect(lifeCards(g)).toEqual([TOP, ...MINE]);
    expect(deck(g)).toHaveLength(14);
  });

  it('then the top card of the opponent’s Life is trashed', () => {
    const g = game();
    expect(lifeCards(g, 'p2')).toEqual([V.c4, V.c5]);
    expect(trash(g, 'p2')).toEqual([V.c3]);
  });

  it('the trashed Life card does not go to the opponent’s hand', () => {
    const g = game();
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('a different Big Mom Pirates Leader (Katakuri) works as well', () => {
    const g = game(LD.bmp);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(count(g, 'p2', 'life')).toBe(2);
  });

  it('a Leader without the {Big Mom Pirates} type: neither effect happens', () => {
    const g = game(LD.akp);
    expect(lifeCards(g)).toEqual(MINE);
    expect(lifeCards(g, 'p2')).toEqual(THEIRS);
    expect(deck(g)).toHaveLength(15);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('the opponent has no Life cards: your own add still happens, nothing to trash', () => {
    const g = game(LD.linlin, { life: [] });
    expect(lifeCards(g)[0]).toBe(TOP);
    expect(count(g, 'p2', 'life')).toBe(0);
  });

  it('Linlin stays on the field (12000 power) after the effect', () => {
    const g = game();
    const l = g.find('p1', 'characters', LIN);
    expect(g.power(l)).toBe(12000);
  });

  it('only 1 card is trashed from the opponent’s Life, not more', () => {
    const g = game();
    expect(count(g, 'p2', 'life')).toBe(2);
  });
});
