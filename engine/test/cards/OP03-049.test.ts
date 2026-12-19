/** OP03-049 Patty. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, deckOf, mk, noneIfAsked } from './helpers-op03g3.ts';

const ID = 'OP03-049';
const start = (deck: number, mine: string[] = [], theirs: string[] = []) =>
  mk({ hand: [ID], characters: mine, deck: deckOf(deck) }, { characters: theirs });

describe('OP03-049 Patty', () => {
  it('[On Play] with 20 or less cards in your deck: returns up to 1 Character with a cost of 3 or less to its owner’s hand', () => {
    const g = start(20, [], [V.c3, V.c4]);
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 4
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(hand(g, 'p2')).toEqual([V.c3]);
  });

  it('your own Character may be returned too (either side), Patty herself included', () => {
    const g = start(5, [V.c2]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true); // cost 3
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('with 21 cards in your deck nothing happens', () => {
    const g = start(21, [], [V.c3]);
    play(g, ID);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": may return nothing', () => {
    const g = start(20, [], [V.c3]);
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('with only too-expensive Characters nothing is returned', () => {
    const g = start(20, [], [V.c5]);
    play(g, ID);
    noneIfAsked(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});
