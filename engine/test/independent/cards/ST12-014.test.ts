/**
 * ST12-014 Duval (Blue Character, cost 2, 1000, Counter +1000, {The Flying Fish Riders}).
 * "[Blocker] [On Play] Look at 3 cards from the top of your deck and place them at the top or bottom
 *  of the deck in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  blockWith,
  chars,
  deck,
  kind,
  LDR,
  mk,
  orderNext,
  playFromHand,
  S,
  VN,
  idle,
  hand,
  times,
} from './helpers-st10-14-ind-g2.ts';

const D = 'ST12-014';

describe('ST12-014 Duval', () => {
  it('[Blocker]: after the opponent attacks, Duval can block and the Leader takes no damage', () => {
    const g = mk({ leader: LDR.blue, characters: [D] }, { characters: [S.c6] }, 'p2');
    attack(g, at(g, 'p2', 'characters', S.c6), g.leader('p1'));
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', D)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', D));
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('[Blocker]: a rested Duval cannot block', () => {
    const g = mk(
      { leader: LDR.blue, characters: [{ card: D, rested: true }] },
      { characters: [S.c6] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', S.c6), g.leader('p1'));
    expect(g.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(false);
  });

  it('[On Play]: asks top or bottom for the 3 cards, then the order', () => {
    const g = mk({ leader: LDR.blue, hand: [D], deck: [S.c3, S.c5, S.c4, S.c2, S.c1] });
    playFromHand(g, D);
    expect(kind(g)).toBe('choose');
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(2);
  });

  it('[On Play]: all 3 on top in the chosen order (Kingdew, Marco, Hajrudin)', () => {
    const g = mk({ leader: LDR.blue, hand: [D], deck: [S.c3, S.c5, S.c4, S.c2, S.c1] });
    playFromHand(g, D);
    act(g, { type: 'pick', choice: { option: 'top' } });
    orderNext(g, at(g, 'p1', 'deck', S.c5));
    orderNext(g, at(g, 'p1', 'deck', S.c3));
    expect(deck(g)).toEqual([S.c5, S.c3, S.c4, S.c2, S.c1]);
    expect(idle(g)).toBe(true);
  });

  it('[On Play]: all 3 on the bottom in the chosen order; cards 4 and 5 move up', () => {
    const g = mk({ leader: LDR.blue, hand: [D], deck: [S.c3, S.c5, S.c4, S.c2, S.c1] });
    playFromHand(g, D);
    act(g, { type: 'pick', choice: { option: 'bottom' } });
    orderNext(g, at(g, 'p1', 'deck', S.c4));
    orderNext(g, at(g, 'p1', 'deck', S.c3));
    expect(deck(g)).toEqual([S.c2, S.c1, S.c4, S.c3, S.c5]);
  });

  it('[On Play]: no card is added to the hand and the deck size is unchanged', () => {
    const g = mk({ leader: LDR.blue, hand: [D], deck: [S.c3, S.c5, S.c4, S.c2, S.c1] });
    playFromHand(g, D);
    act(g, { type: 'pick', choice: { option: 'top' } });
    orderNext(g, at(g, 'p1', 'deck', S.c3));
    orderNext(g, at(g, 'p1', 'deck', S.c5));
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(5);
    expect(chars(g, 'p1')).toEqual([D]);
  });

  it('[On Play]: with exactly 3 cards in the deck the whole deck is looked at', () => {
    const g = mk({ leader: LDR.blue, hand: [D], deck: [S.c3, S.c5, S.c4] });
    playFromHand(g, D);
    act(g, { type: 'pick', choice: { option: 'bottom' } });
    orderNext(g, at(g, 'p1', 'deck', S.c4));
    orderNext(g, at(g, 'p1', 'deck', S.c5));
    expect(deck(g)).toEqual([S.c4, S.c5, S.c3]);
  });

  it('[On Play] does not fire again when Duval blocks', () => {
    const g = mk(
      { leader: LDR.blue, characters: [D], deck: times(4, VN.gordon) },
      { characters: [S.c6] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', S.c6), g.leader('p1'));
    blockWith(g, at(g, 'p1', 'characters', D));
    expect(deck(g)).toHaveLength(4);
    expect(kind(g)).toBe('main');
  });
});
