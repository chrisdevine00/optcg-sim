/**
 * ST09-010 Portgas.D.Ace (Yellow Character, cost 6, 7000, no Counter, {Land of Wano}/{Whitebeard Pirates}).
 * "[Once Per Turn] If this Character would be K.O.'d, you may trash 1 card from the top or bottom of your
 *  Life cards instead."
 * Official Q&A: with no Life cards it cannot be used.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  chars,
  count,
  finish,
  hand,
  kind,
  LD,
  lifeCards,
  script,
  theirs,
  trash,
  V,
} from './helpers-st0109-ind-g6.ts';

const A = 'ST09-010';
const LIFE = [V.c1, V.c2, V.c3];

/** p2 attacks p1's rested Ace with an 8000 Character (and a second one in hand of the field). */
function hit(p1: object = {}) {
  const g = theirs(
    { leader: LD.luffy, characters: [{ card: A, rested: true }], life: LIFE, ...p1 },
    { leader: LD.luffy, characters: [V.c6, V.c6] },
  );
  attack(g, g.find('p2', 'characters', V.c6, 0), g.find('p1', 'characters', A));
  return g;
}

describe('ST09-010 Portgas.D.Ace', () => {
  it('K.O.d in battle: trash the top Life card instead, Ace stays on the field', () => {
    const g = hit();
    finish(g);
    script(g, 'p1', ['yes', 'top']);
    finish(g);
    expect(chars(g, 'p1')).toEqual([A]);
    expect(lifeCards(g, 'p1')).toEqual([V.c2, V.c3]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('the bottom Life card may be trashed instead', () => {
    const g = hit();
    finish(g);
    script(g, 'p1', ['yes', 'bottom']);
    finish(g);
    expect(chars(g, 'p1')).toEqual([A]);
    expect(lifeCards(g, 'p1')).toEqual([V.c1, V.c2]);
    expect(trash(g, 'p1')).toEqual([V.c3]);
  });

  it('"you may": declining lets it be K.O.d and Life is untouched', () => {
    const g = hit();
    finish(g);
    script(g, 'p1', ['no']);
    finish(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([A]);
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('Q&A: with no Life cards the replacement cannot be used and Ace is K.O.d', () => {
    const g = hit({ life: [] });
    finish(g);
    script(g, 'p1', ['yes', 'top']);
    finish(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([A]);
  });

  it('[Once Per Turn]: a second K.O. in the same turn is not replaced', () => {
    const g = hit();
    finish(g);
    script(g, 'p1', ['yes', 'top']);
    finish(g);
    expect(kind(g)).toBe('main');
    attack(g, g.find('p2', 'characters', V.c6, 1), g.find('p1', 'characters', A));
    finish(g);
    script(g, 'p1', ['yes', 'top']);
    finish(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(trash(g, 'p1')).toContain(A);
  });

  it('with exactly 1 Life card it can still be paid, leaving 0 Life', () => {
    const g = hit({ life: [V.c1] });
    finish(g);
    script(g, 'p1', ['yes', 'top']);
    finish(g);
    expect(chars(g, 'p1')).toEqual([A]);
    expect(count(g, 'p1', 'life')).toBe(0);
  });

  it('a battle it survives needs no replacement: a weaker attacker leaves Life alone', () => {
    const g = theirs(
      { leader: LD.luffy, characters: [{ card: A, rested: true }], life: LIFE },
      { leader: LD.luffy, characters: [V.c3] },
    );
    attack(g, g.find('p2', 'characters', V.c3), g.find('p1', 'characters', A));
    finish(g);
    expect(chars(g, 'p1')).toEqual([A]);
    expect(count(g, 'p1', 'life')).toBe(3);
  });
});
