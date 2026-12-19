/** OP05-034 Baby 5 (searches the top 5 for a {Donquixote Pirates} card). */
import { describe, expect, it } from 'vitest';
import { cardsOf, finishOrder } from './helpers-a09g1.ts';
import {
  activate,
  at,
  canPick,
  DP,
  don,
  expectDecision,
  hand,
  isRested,
  mk,
  none,
  offeredAb,
  pick,
  rested,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-034';
// Top 5: V.c5, DP.c2, V.c3, DP.c3, V.c4; then V.c1, V.c2, V.c7.
const DECK = [V.c5, DP.c2, V.c3, DP.c3, V.c4, V.c1, V.c2, V.c7];

describe('OP05-034 Baby 5', () => {
  const act = (g: ReturnType<typeof mk>) => activate(g, at(g, 'p1', 'characters', ID), 'main');

  it('[Activate: Main] (1) rest this Character: looks at 5, adds up to 1 {Donquixote Pirates} card to your hand, the rest go to the bottom', () => {
    const g = mk({ characters: [ID], deck: DECK });
    act(g);
    expect(don(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
    expect(isRested(g, at(g, 'p1', 'characters', ID))).toBe(true);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', DP.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', DP.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c3))).toBe(false);
    pick(g, [g.find('p1', 'deck', DP.c3)]);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(DP.c3);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([DP.c3]);
    const deck = cardsOf(g, 'p1', 'deck');
    expect(deck).toHaveLength(7);
    expect(deck.slice(0, 3)).toEqual([V.c1, V.c2, V.c7]); // the unlooked cards are now on top
    expect(deck.slice(3).sort()).toEqual([V.c5, DP.c2, V.c3, V.c4].sort()); // the rest at the bottom
  });

  it('"up to 1": may take nothing; all 5 go to the bottom', () => {
    const g = mk({ characters: [ID], deck: DECK });
    act(g);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck').slice(0, 3)).toEqual([V.c1, V.c2, V.c7]);
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(8);
  });

  it('takes at most 1 although two {Donquixote Pirates} cards are in the 5', () => {
    const g = mk({ characters: [ID], deck: DECK });
    act(g);
    pick(g, [g.find('p1', 'deck', DP.c2)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([DP.c2]);
  });

  it('only the top 5 are looked at, and only the type counts', () => {
    const g = mk({ characters: [ID], deck: [V.c3, V.c2, V.c1, V.c4, V.c5, DP.c2] });
    act(g);
    expect(canPick(g, g.find('p1', 'deck', DP.c2))).toBe(false); // 6th card
    expect(canPick(g, g.find('p1', 'deck', V.c3))).toBe(false); // another type
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('must not be offered with no active DON!! or when Baby 5 is rested', () => {
    const poor = mk({ characters: [ID], costArea: { active: 0, rested: 2 } });
    expect(offeredAb(poor, at(poor, 'p1', 'characters', ID), 'main')).toBe(false);
    const tired = mk({ characters: [rested(ID)] });
    expect(offeredAb(tired, at(tired, 'p1', 'characters', ID), 'main')).toBe(false);
  });
});
