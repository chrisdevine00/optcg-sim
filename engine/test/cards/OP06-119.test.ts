/** OP06-119 Sanji. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { mk, names, orderAll } from './helpers-op06g4.ts';

const ID = 'OP06-119';
const EVENT = 'OP03-056';
const COST10 = 'P-041';
const deck = (top: string) => [top, V.c1, V.c2, V.c3];
const start = (top: string) => {
  const g = mk({ hand: [ID], deck: deck(top) });
  play(g, ID);
  return g;
};

describe('OP06-119 Sanji', () => {
  it('[On Play]: reveals the top card and plays it when it is a Character with cost 9 or less', () => {
    const g = start(V.c7);
    expect(g.eventsOfType('CardRevealed').length).toBeGreaterThan(0);
    pick(g, [g.find('p1', 'deck', V.c7)]);
    expect(names(g, 'p1', 'characters')).toEqual([ID, V.c7]);
    expect(names(g, 'p1', 'deck')).toEqual([V.c1, V.c2, V.c3]);
  });
  it('"up to 1": declined, the revealed card is placed at the bottom of the deck', () => {
    const g = start(V.c7);
    none(g);
    orderAll(g);
    expect(names(g, 'p1', 'characters')).toEqual([ID]);
    expect(names(g, 'p1', 'deck')).toEqual([V.c1, V.c2, V.c3, V.c7]);
  });
  it('another [Sanji] is not played and goes to the bottom', () => {
    const g = start(ID);
    expect(dec(g)?.kind).not.toBe('choose');
    orderAll(g);
    expect(names(g, 'p1', 'characters')).toEqual([ID]);
    expect(names(g, 'p1', 'deck').at(-1)).toBe(ID);
    expect(g.zone('p1', 'deck')).toHaveLength(4);
  });
  it('an Event on top is not played and goes to the bottom', () => {
    const g = start(EVENT);
    orderAll(g);
    expect(names(g, 'p1', 'deck')).toEqual([V.c1, V.c2, V.c3, EVENT]);
  });
  it('a Character with cost 10 is not played and goes to the bottom', () => {
    const g = start(COST10);
    orderAll(g);
    expect(names(g, 'p1', 'characters')).toEqual([ID]);
    expect(names(g, 'p1', 'deck').at(-1)).toBe(COST10);
  });
  it('a played card is not placed at the bottom: the deck keeps the other cards in order', () => {
    const g = start(V.c3);
    pick(g, [g.find('p1', 'deck', V.c3)]);
    expectDecision(g, 'main');
    expect(names(g, 'p1', 'deck')).toEqual([V.c1, V.c2, V.c3]);
  });
});
