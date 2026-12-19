/**
 * OP03-109 Charlotte Chiffon (Yellow Character, cost 2, 3000, no Counter, <Wisdom>, {Big Mom Pirates}).
 * "[On Play] You may trash 1 card from the top or bottom of your Life cards: Add up to 1 card from
 *  the top of your deck to the top of your Life cards."
 */
import { describe, expect, it } from 'vitest';
import { count, deck, hand, lifeCards, mine, script, trash, V } from './helpers-op03-ind-g5.ts';
import { play } from '../helpers.ts';

const CH = 'OP03-109';
const TOP = V.sunny;
const LIFE = [V.komachiyo, V.c2, V.c3, V.c4];

function game(p1: object = {}) {
  return mine({
    hand: [CH],
    life: LIFE,
    deck: [TOP, ...Array(14).fill(V.gordon)],
    ...p1,
  });
}
const cast = (g: ReturnType<typeof game>) => play(g, g.find('p1', 'hand', CH));

describe('OP03-109 Charlotte Chiffon: [On Play] trash top or bottom Life: deck top to Life top', () => {
  it('trashing the top Life card: it goes to the trash and the deck top becomes the top Life card', () => {
    const g = game();
    cast(g);
    script(g, 'p1', ['yes', 'top', 'yes']);
    expect(trash(g)).toEqual([V.komachiyo]);
    expect(lifeCards(g)).toEqual([TOP, V.c2, V.c3, V.c4]);
    expect(deck(g)).toHaveLength(14);
  });

  it('trashing the bottom Life card: the bottom card is trashed, the new card is still added on top', () => {
    const g = game();
    cast(g);
    script(g, 'p1', ['yes', 'bottom', 'yes']);
    expect(trash(g)).toEqual([V.c4]);
    expect(lifeCards(g)).toEqual([TOP, V.komachiyo, V.c2, V.c3]);
  });

  it('the trashed Life card is not added to the hand', () => {
    const g = game();
    cast(g);
    script(g, 'p1', ['yes', 'top', 'yes']);
    expect(hand(g)).toEqual([]);
  });

  it('Life count is unchanged (4) when the effect completes', () => {
    const g = game();
    cast(g);
    script(g, 'p1', ['yes', 'top', 'yes']);
    expect(count(g, 'p1', 'life')).toBe(4);
  });

  it('"You may": declining the cost changes nothing', () => {
    const g = game();
    cast(g);
    script(g, 'p1', ['no']);
    expect(lifeCards(g)).toEqual(LIFE);
    expect(trash(g)).toEqual([]);
    expect(deck(g)).toHaveLength(15);
  });

  it('"up to 1": after paying, adding nothing leaves Life one card down', () => {
    const g = game();
    cast(g);
    script(g, 'p1', ['yes', 'top', 'no']);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(trash(g)).toEqual([V.komachiyo]);
    expect(deck(g)).toHaveLength(15);
  });

  it('no Life cards: the cost cannot be paid, nothing is added', () => {
    const g = game({ life: [] });
    cast(g);
    script(g, 'p1', ['yes', 'top', 'yes']);
    expect(count(g, 'p1', 'life')).toBe(0);
    expect(deck(g)).toHaveLength(15);
  });

  it('1 Life card: it may be trashed as the cost, and the deck top becomes the only Life card', () => {
    const g = game({ life: [V.komachiyo] });
    cast(g);
    script(g, 'p1', ['yes', 'top', 'yes']);
    expect(trash(g)).toEqual([V.komachiyo]);
    expect(lifeCards(g)).toEqual([TOP]);
  });

  it('Chiffon itself is played: it is on the field after the effect', () => {
    const g = game();
    cast(g);
    script(g, 'p1', ['no']);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([CH]);
  });
});
