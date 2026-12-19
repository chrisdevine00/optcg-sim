/** P-068 Sanji. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, game, option, PLAIN_BLUE, trash, times, V } from './helpers.ts';
import { finishOrder } from './helpers-luffyace.ts';

const ID = 'P-068';
const top5 = [V.c1, V.c2, V.c3, V.c4, V.c5];
const start = (deck: string[] = [...top5, ...times(5, BLUE)]) =>
  game({ leader: PLAIN_BLUE, characters: [ID], deck }, { leader: PLAIN_BLUE });
const act = (g: ReturnType<typeof start>) =>
  g.act({ type: 'activate', card: g.find('p1', 'characters', ID), ability: 'activate' });

describe('P-068 Sanji', () => {
  it('[Activate: Main] trash this Character: look at 5 and place all of them on top (in an order you choose)', () => {
    const g = start();
    act(g);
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

  it('the cost trashes Sanji; nothing else moves, and no card goes to the hand', () => {
    const g = start();
    act(g);
    option(g, 'top');
    finishOrder(g);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expectDecision(g, 'main', 'p1');
  });

  it('boundary: a deck of fewer than 5 cards looks at what is there', () => {
    const g = start([V.c1, V.c2, V.c3]);
    act(g);
    option(g, 'bottom');
    finishOrder(g);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
    expectDecision(g, 'main', 'p1');
  });

  it("does not touch the opponent's deck", () => {
    const g = game({ leader: PLAIN_BLUE, characters: [ID] }, { leader: PLAIN_BLUE, deck: top5 });
    act(g);
    option(g, 'bottom');
    finishOrder(g);
    expect(g.zone('p2', 'deck').map((c) => c.card)).toEqual(top5);
  });
});
