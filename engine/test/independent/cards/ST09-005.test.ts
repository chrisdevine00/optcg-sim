/**
 * ST09-005 Kouzuki Oden (Yellow Character, cost 7, 7000, no Counter, {Land of Wano}/{Kouzuki Clan}).
 * "[DON!! x1] This Character gains [Double Attack]. [On K.O.] You may trash 2 cards from your hand:
 *  Add up to 1 card from the top of your deck to the top of your Life cards."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  chars,
  count,
  deck,
  drive,
  finish,
  hand,
  hasKeyword,
  kind,
  LD,
  lifeCards,
  mine,
  theirs,
  trash,
  V,
} from './helpers-st0109-ind-g6.ts';

const O = 'ST09-005';
const TOP = V.sunny;
const LIFE = [V.c1, V.c2, V.c3, V.c4];

describe('ST09-005 Kouzuki Oden', () => {
  it('with 1 DON!! it has [Double Attack]; without DON!! it does not', () => {
    const a = mine({ leader: LD.luffy, characters: [{ card: O, don: 1 }] });
    expect(hasKeyword(a, a.find('p1', 'characters', O), 'Double Attack')).toBe(true);
    const b = mine({ leader: LD.luffy, characters: [O] });
    expect(hasKeyword(b, b.find('p1', 'characters', O), 'Double Attack')).toBe(false);
  });

  it('an unblocked attack on the Leader with 1 DON!! deals 2 damage', () => {
    const g = mine(
      { leader: LD.luffy, characters: [{ card: O, don: 1 }] },
      { leader: LD.luffy, life: LIFE },
    );
    attack(g, g.find('p1', 'characters', O), g.leader('p2'));
    finish(g);
    expect(count(g, 'p2', 'life')).toBe(2);
  });

  it('without DON!! the attack deals 1 damage', () => {
    const g = mine({ leader: LD.luffy, characters: [O] }, { leader: LD.luffy, life: LIFE });
    attack(g, g.find('p1', 'characters', O), g.leader('p2'));
    finish(g);
    expect(count(g, 'p2', 'life')).toBe(3);
  });

  function koed(p1: object = {}) {
    const g = theirs(
      {
        leader: LD.luffy,
        characters: [{ card: O, rested: true }],
        hand: [V.c1, V.c2, V.c3],
        life: [V.c4, V.c5],
        deck: [TOP, ...Array(10).fill(V.gordon)],
        ...p1,
      },
      { leader: LD.luffy, characters: [V.c8] },
    );
    attack(g, g.find('p2', 'characters', V.c8), g.find('p1', 'characters', O));
    finish(g);
    return g;
  }

  it('[On K.O.]: trash 2 cards from hand, then the deck top goes on top of Life', () => {
    const g = koed();
    expect(chars(g, 'p1')).toEqual([]);
    drive(g, 'p1');
    expect(trash(g, 'p1').filter((c) => c !== O)).toHaveLength(2);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(lifeCards(g, 'p1')[0]).toBe(TOP);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(deck(g, 'p1')).toHaveLength(10);
  });

  it('"you may": declining the cost trashes nothing and adds no Life', () => {
    const g = koed();
    drive(g, 'p1', { yes: false });
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(deck(g, 'p1')).toHaveLength(11);
  });

  it('with only 1 card in hand the cost cannot be paid: no Life is added', () => {
    const g = koed({ hand: [V.c1] });
    drive(g, 'p1');
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('with exactly 2 cards in hand both are trashed to pay', () => {
    const g = koed({ hand: [V.c1, V.c2] });
    drive(g, 'p1');
    expect(hand(g, 'p1')).toEqual([]);
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('the Life card added comes from the deck, not the hand or trash', () => {
    const g = koed();
    drive(g, 'p1');
    expect(kind(g)).not.toBe('choose');
    expect(lifeCards(g, 'p1')).toHaveLength(3);
    expect(lifeCards(g, 'p1')[1]).toBe(V.c4);
  });
});
