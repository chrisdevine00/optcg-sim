/**
 * ST09-008 Shimotsuki Ushimaru (Yellow Character, cost 5, 6000, no Counter, {Land of Wano}).
 * "[DON!! x1] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your
 *  hand: Play up to 1 yellow {Land of Wano} type Character card with a cost of 4 or less from your hand."
 * Official Q&A: the card just added from Life can itself be played if it qualifies.
 */
import { describe, expect, it } from 'vitest';
import {
  attackLeader,
  chars,
  choose,
  chooseNone,
  count,
  hand,
  kind,
  LD,
  lifeCards,
  mine,
  offeredCards,
  script,
  SC,
  V,
} from './helpers-st0109-ind-g6.ts';

const U = 'ST09-008';
const LIFE = [V.c1, V.c2, V.c3];

function swing(p1: object = {}, don = 1) {
  const g = mine(
    { leader: LD.luffy, characters: [{ card: U, don }], life: LIFE, ...p1 },
    { leader: LD.luffy },
  );
  attackLeader(g, g.find('p1', 'characters', U));
  return g;
}

const HAND = [SC.yellowWano2, SC.yellowWano3, SC.yellowWano5, SC.yellowOther4, SC.redWano1];

describe('ST09-008 Shimotsuki Ushimaru', () => {
  it('offers only yellow {Land of Wano} Characters of cost 4 or less from hand', () => {
    const g = swing({ hand: HAND });
    script(g, 'p1', ['yes', 'top']);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([SC.yellowWano2, SC.yellowWano3].sort());
  });

  it('plays the chosen Character and the Life card goes to hand', () => {
    const g = swing({ hand: HAND });
    script(g, 'p1', ['yes', 'top']);
    choose(g, [g.find('p1', 'hand', SC.yellowWano3)]);
    expect(chars(g, 'p1')).toEqual([U, SC.yellowWano3]);
    expect(hand(g, 'p1')).toHaveLength(HAND.length - 1 + 1);
    expect(hand(g, 'p1')).toContain(V.c1);
    expect(lifeCards(g, 'p1')).toEqual([V.c2, V.c3]);
  });

  it('bottom Life card can be the one added', () => {
    const g = swing({ hand: HAND });
    script(g, 'p1', ['yes', 'bottom']);
    choose(g, [g.find('p1', 'hand', SC.yellowWano2)]);
    expect(hand(g, 'p1')).toContain(V.c3);
    expect(lifeCards(g, 'p1')).toEqual([V.c1, V.c2]);
  });

  it('Q&A: the Life card added by this effect can itself be played', () => {
    const g = swing({ life: [SC.yellowWano3, V.c2, V.c3] });
    script(g, 'p1', ['yes', 'top']);
    expect(offeredCards(g)).toEqual([SC.yellowWano3]);
    choose(g, [g.find('p1', 'hand', SC.yellowWano3)]);
    expect(chars(g, 'p1')).toEqual([U, SC.yellowWano3]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('"you may": declining the cost changes nothing', () => {
    const g = swing({ hand: HAND });
    script(g, 'p1', ['no']);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('"up to 1": after paying, playing nothing is allowed and the Life card is still gone', () => {
    const g = swing({ hand: HAND });
    script(g, 'p1', ['yes', 'top']);
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(count(g, 'p1', 'life')).toBe(2);
  });

  it('without DON!! given the ability does not fire', () => {
    const g = swing({ hand: HAND }, 0);
    expect(kind(g)).toBe('block');
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('no Life cards: the cost cannot be paid, so nothing is played', () => {
    const g = swing({ hand: HAND, life: [] });
    script(g, 'p1', ['yes', 'top']);
    expect(chars(g, 'p1')).toEqual([U]);
  });
});
