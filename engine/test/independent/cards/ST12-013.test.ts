/**
 * ST12-013 Zeff (Blue Character, cost 5, 5000, Counter +1000, {East Blue}).
 * "[On Play] Look at 3 cards from the top of your deck and place them at the top or bottom of the deck
 *  in any order.
 *  [When Attacking] Reveal 1 card from the top of your deck and play up to 1 Character card with a
 *  cost of 2 rested. Then, place the rest at the top or bottom of your deck."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  chooseNone,
  closeEmpty,
  deck,
  deckIds,
  isRested,
  kind,
  LDR,
  mk,
  orderNext,
  pick,
  playFromHand,
  S,
  idle,
} from './helpers-st10-14-ind-g2.ts';

const Z = 'ST12-013';
const EV = 'ST12-017';

describe('ST12-013 Zeff', () => {
  it('[On Play]: the 3 cards go to the top in the chosen order', () => {
    const g = mk({ leader: LDR.blue, hand: [Z], deck: [S.c3, S.c5, S.c4, S.c2, S.c1] });
    playFromHand(g, Z);
    expect(kind(g)).toBe('choose');
    act(g, { type: 'pick', choice: { option: 'top' } });
    const [a, b] = deckIds(g).slice(0, 3).reverse().slice(0, 2); // c4 (3rd), c5 (2nd)
    void a;
    void b;
    // ask for Hajrudin (c4) first, then Marco (c3), leaving Kingdew (c5) last
    orderNext(g, at(g, 'p1', 'deck', S.c4));
    orderNext(g, at(g, 'p1', 'deck', S.c3));
    expect(deck(g)).toEqual([S.c4, S.c3, S.c5, S.c2, S.c1]);
    expect(idle(g)).toBe(true);
  });

  it('[On Play]: the 3 cards can all go to the bottom, in the chosen order', () => {
    const g = mk({ leader: LDR.blue, hand: [Z], deck: [S.c3, S.c5, S.c4, S.c2, S.c1] });
    playFromHand(g, Z);
    act(g, { type: 'pick', choice: { option: 'bottom' } });
    orderNext(g, at(g, 'p1', 'deck', S.c5));
    orderNext(g, at(g, 'p1', 'deck', S.c4));
    expect(deck(g)).toEqual([S.c2, S.c1, S.c5, S.c4, S.c3]);
  });

  it('[On Play]: only 3 cards are touched: cards 4 and 5 keep their place when placed on top', () => {
    const g = mk({ leader: LDR.blue, hand: [Z], deck: [S.c3, S.c5, S.c4, S.c2, S.c1] });
    playFromHand(g, Z);
    act(g, { type: 'pick', choice: { option: 'top' } });
    orderNext(g, at(g, 'p1', 'deck', S.c3));
    orderNext(g, at(g, 'p1', 'deck', S.c5));
    expect(deck(g)).toEqual([S.c3, S.c5, S.c4, S.c2, S.c1]);
  });

  it('[On Play]: nothing is drawn or played', () => {
    const g = mk({ leader: LDR.blue, hand: [Z], deck: [S.c2, S.c5, S.c4, S.c3, S.c1] });
    playFromHand(g, Z);
    act(g, { type: 'pick', choice: { option: 'top' } });
    orderNext(g, at(g, 'p1', 'deck', S.c2));
    orderNext(g, at(g, 'p1', 'deck', S.c5));
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(chars(g, 'p1')).toEqual([Z]);
  });

  const attackWith = (deckList: string[]) => {
    const g = mk({ leader: LDR.blue, characters: [Z], deck: deckList });
    attack(g, at(g, 'p1', 'characters', Z), g.leader('p2'));
    return g;
  };

  it('[When Attacking]: a revealed cost-2 Character is played rested', () => {
    const g = attackWith([S.c2, S.c5, S.c4]);
    pick(g, at(g, 'p1', 'deck', S.c2));
    expect(chars(g, 'p1').sort()).toEqual([S.c2, Z].sort());
    expect(isRested(g, at(g, 'p1', 'characters', S.c2))).toBe(true);
    expect(deck(g)).toEqual([S.c5, S.c4]);
    expect(kind(g)).toBe('block');
  });

  it('[When Attacking]: a cost-3 Character is not played and is placed at the bottom', () => {
    const g = attackWith([S.c3, S.c5, S.c4]);
    closeEmpty(g);
    act(g, { type: 'pick', choice: { option: 'bottom' } });
    expect(deck(g)).toEqual([S.c5, S.c4, S.c3]);
    expect(chars(g, 'p1')).toEqual([Z]);
  });

  it('[When Attacking]: a cost-2 Event is not a Character', () => {
    const g = attackWith([EV, S.c5, S.c4]);
    closeEmpty(g);
    act(g, { type: 'pick', choice: { option: 'top' } });
    expect(deck(g)).toEqual([EV, S.c5, S.c4]);
    expect(chars(g, 'p1')).toEqual([Z]);
  });

  it('[When Attacking] "up to 1": a revealed cost-2 Character may be declined, then placed top or bottom', () => {
    const g = attackWith([S.c2, S.c5, S.c4]);
    chooseNone(g);
    act(g, { type: 'pick', choice: { option: 'bottom' } });
    expect(deck(g)).toEqual([S.c5, S.c4, S.c2]);
    expect(chars(g, 'p1')).toEqual([Z]);
  });

  it('[When Attacking] needs no DON!! given to Zeff', () => {
    const g = attackWith([S.c2, S.c5]);
    expect(kind(g)).toBe('choose');
  });
});
