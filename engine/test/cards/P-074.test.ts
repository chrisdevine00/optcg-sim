/** P-074 Portgas.D.Ace. */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
  expectDecision,
  game,
  hand,
  option,
  PLAIN_BLUE,
  times,
  trash,
  V,
} from './helpers.ts';
import { finishOrder } from './helpers-luffyace.ts';

const ID = 'P-074';
const top5 = [V.c1, V.c2, V.c3, V.c4, V.c5];
const start = (deck: string[] = [...top5, ...times(5, BLUE)]) =>
  game(
    { leader: PLAIN_BLUE, characters: [ID], deck, costArea: { active: 10, rested: 0 } },
    { leader: PLAIN_BLUE },
  );
const act = (g: ReturnType<typeof start>) =>
  g.act({ type: 'activate', card: g.find('p1', 'characters', ID), ability: 'activate' });

describe('P-074 Portgas.D.Ace', () => {
  it('[Activate: Main] return this Character to the hand: look at 5 and place all of them on top, in any order', () => {
    const g = start();
    act(g);
    // The cost is paid first: Ace is already in the hand.
    expect(hand(g, 'p1')).toEqual([ID]);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options?.map((o) => o.id)).toEqual(['top', 'bottom']);
    option(g, 'top');
    finishOrder(g);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck.slice(0, 5).sort()).toEqual([...top5].sort());
    expect(deck.slice(5)).toEqual(times(5, BLUE));
  });

  it('or all of them at the bottom', () => {
    const g = start();
    act(g);
    option(g, 'bottom');
    finishOrder(g);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck.slice(0, 5)).toEqual(times(5, BLUE));
    expect(deck.slice(5).sort()).toEqual([...top5].sort());
  });

  it('Ace goes to the hand, not the trash, and the field is left empty', () => {
    const g = start();
    act(g);
    option(g, 'top');
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('boundary: a deck of fewer than 5 cards looks at what is there', () => {
    const g = start([V.c1, V.c2]);
    act(g);
    option(g, 'top');
    finishOrder(g);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });

  it('can be played again and used again the same turn (no [Once Per Turn])', () => {
    const g = start();
    act(g);
    option(g, 'top');
    finishOrder(g);
    g.act({ type: 'playCard', card: g.find('p1', 'hand', ID) });
    expect(g.legal().some((a) => a.type === 'activate' && a.ability === 'activate')).toBe(true);
  });
});
