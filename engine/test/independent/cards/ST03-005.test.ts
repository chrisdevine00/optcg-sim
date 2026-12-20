/**
 * ST03-005 Dracule Mihawk (Character, Blue, cost 4, 5000, Counter +2000, {The Seven Warlords of the Sea}).
 * "[DON!! x1] [When Attacking] Draw 2 cards and trash 2 cards from your hand."
 * Official Q&A (ledger Q44): with 1 or no card in the deck the draw loses the game (deck-out).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  choose,
  choices,
  deck,
  hand,
  kind,
  pos,
  trash,
  VN,
  canFinish,
} from './helpers-st0109-ind-g2.ts';
import { result } from '../helpers.ts';

const U = 'ST03-005';
const DECK = [VN.c1, VN.c2, VN.c3, VN.c4, VN.c5];

function swing(don: number, hnd: string[] = [VN.c6], dk: string[] = DECK) {
  const g = pos({
    characters: [{ card: U, don }],
    hand: hnd,
    deck: dk,
    costArea: { active: 8, rested: 0 },
  });
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
  return g;
}

describe('ST03-005 Dracule Mihawk', () => {
  it('[DON!! x1] [When Attacking]: draws 2 cards, then asks me to trash 2', () => {
    const g = swing(1);
    expect(hand(g)).toHaveLength(3);
    expect(deck(g)).toEqual(DECK.slice(2));
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
  });

  it('the 2 just-drawn cards can themselves be trashed', () => {
    const g = swing(1);
    choose(g, [g.find('p1', 'hand', VN.c1), g.find('p1', 'hand', VN.c2)]);
    expect(hand(g)).toEqual([VN.c6]);
    expect(trash(g).sort()).toEqual([VN.c1, VN.c2].sort());
  });

  it('trashes exactly the 2 chosen cards; net hand size is unchanged', () => {
    const g = swing(1);
    choose(g, [g.find('p1', 'hand', VN.c1), g.find('p1', 'hand', VN.c6)]);
    expect(hand(g)).toEqual([VN.c2]);
    expect(trash(g).sort()).toEqual([VN.c1, VN.c6].sort());
  });

  it('the trash is not "up to": it cannot be finished with fewer than 2 cards', () => {
    const g = swing(1);
    act(g, { type: 'pick', choice: choices(g)[0]! });
    expect(canFinish(g)).toBe(false);
    expect(choices(g).length).toBeGreaterThan(0);
  });

  it('without a DON!! card given, attacking draws nothing', () => {
    const g = swing(0);
    expect(hand(g)).toEqual([VN.c6]);
    expect(deck(g)).toEqual(DECK);
    expect(kind(g)).not.toBe('choose');
  });

  it('draws and trashes only for me: the opponent’s hand and deck are untouched', () => {
    const g = pos(
      {
        characters: [{ card: U, don: 1 }],
        hand: [VN.c6],
        deck: DECK,
        costArea: { active: 8, rested: 0 },
      },
      { hand: [VN.c3], deck: [VN.c4, VN.c5] },
    );
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(hand(g, 'p2')).toEqual([VN.c3]);
    expect(deck(g, 'p2')).toEqual([VN.c4, VN.c5]);
  });

  it('(Q44) with 1 card in the deck the draw of 2 loses me the game', () => {
    const g = swing(1, [VN.c6], [VN.c1]);
    expect(result(g)).toMatchObject({ winner: 'p2' });
  });

  it('with 3 cards in the deck the draw works and the game goes on with 1 card left', () => {
    const g = swing(1, [VN.c6], [VN.c1, VN.c2, VN.c3]);
    expect(result(g)).toBeFalsy();
    expect(hand(g)).toHaveLength(3);
    expect(deck(g)).toEqual([VN.c3]);
  });
});
