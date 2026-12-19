/** OP03-083 Corgy. */
import { describe, expect, it } from 'vitest';
import { projectEvents } from '@optcg/engine';
import { game, none, payDon, pick, PLAIN_BLUE, PLAIN_PURPLE, play, trash, V } from './helpers.ts';
import { idsOf, pickableCards, settle } from './helpers-op13g3.ts';

const ID = 'OP03-083'; // cost 1
const mk = (deck: string[]) =>
  game(
    { leader: PLAIN_PURPLE, hand: [ID], deck, costArea: { active: 1, rested: 0 } },
    { leader: PLAIN_BLUE },
  );
const start = (deck: string[]) => {
  const g = mk(deck);
  play(g, ID);
  payDon(g);
  return g;
};
const top6 = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6];

describe('OP03-083 Corgy', () => {
  it('[On Play] look at 5, trash 2 of them, the other 3 to the bottom', () => {
    const g = start(top6);
    expect(pickableCards(g).sort()).toEqual([V.c1, V.c2, V.c3, V.c4, V.c5].sort());
    pick(g, [g.find('p1', 'deck', V.c1), g.find('p1', 'deck', V.c5)]);
    settle(g);
    expect(trash(g, 'p1').sort()).toEqual([V.c1, V.c5].sort());
    const deck = idsOf(g, 'p1', 'deck');
    expect(deck[0]).toBe(V.c6);
    expect(deck.slice(1).sort()).toEqual([V.c2, V.c3, V.c4].sort());
  });

  it('"up to 2": trash only 1', () => {
    const g = start(top6);
    pick(g, [g.find('p1', 'deck', V.c3)]);
    settle(g);
    expect(trash(g, 'p1')).toEqual([V.c3]);
    expect(idsOf(g, 'p1', 'deck')).toHaveLength(5);
  });

  it('"up to 2": trash none; all 5 go to the bottom', () => {
    const g = start(top6);
    none(g);
    settle(g);
    expect(trash(g, 'p1')).toEqual([]);
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(V.c6);
    expect(idsOf(g, 'p1', 'deck')).toHaveLength(6);
  });

  it('with 2 cards in the deck it looks at 2', () => {
    const g = start([V.c1, V.c2]);
    expect(pickableCards(g).sort()).toEqual([V.c1, V.c2].sort());
    pick(g, [g.find('p1', 'deck', V.c2)]);
    settle(g);
    expect(idsOf(g, 'p1', 'deck')).toEqual([V.c1]);
  });

  it('R20: the trashed cards are public; the cards put at the bottom are not shown', () => {
    const g = mk(top6);
    const before = g.events.length;
    play(g, ID);
    payDon(g);
    pick(g, [g.find('p1', 'deck', V.c2)]);
    settle(g);
    const seen = projectEvents(g.events.slice(before), 'p2');
    const toTrash = seen.filter(
      (e) => e.type === 'CardMoved' && e.from === 'deck' && e.to === 'trash',
    );
    expect(toTrash.map((e) => (e as { card?: string }).card)).toEqual([V.c2]);
    const toBottom = seen.filter(
      (e) => e.type === 'CardMoved' && e.from === 'deck' && e.to === 'deck',
    );
    expect(toBottom.every((e) => (e as { card?: string }).card === undefined)).toBe(true);
  });
});
