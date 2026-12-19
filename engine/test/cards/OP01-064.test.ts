/** OP01-064 Alvida. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, hand, none, pick, trash } from './helpers.ts';
import { attackLeader, canPick, mk, V } from './helpers-op01g3.ts';

const ID = 'OP01-064';
const start = (don = 1) =>
  mk({ characters: [{ card: ID, don }], hand: [V.c1, V.c2] }, { characters: [V.c3, V.c4] });
const go = (g: ReturnType<typeof start>) => attackLeader(g, g.find('p1', 'characters', ID));

describe('OP01-064 Alvida', () => {
  it("[DON!! x1][When Attacking] trash 1 card from hand: returns up to 1 opposing Character with a cost of 3 or less to its owner's hand", () => {
    const g = start();
    go(g);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true); // cost 3: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(hand(g, 'p2')).toContain(V.c3);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c4]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('"You may": declining keeps the hand and returns nothing', () => {
    const g = start();
    go(g);
    decline(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": the card is trashed even if nobody is returned', () => {
    const g = start();
    go(g);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    none(g);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('without a DON!! card given nothing happens', () => {
    const g = start(0);
    go(g);
    expect(dec(g)?.kind).toBe('block');
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('QA-OP01 Q53: the returned Character card can be used for its Counter in that battle', () => {
    const g = start();
    go(g);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    // p2 passes the block, then in the Counter Step the returned card is in hand.
    g.act({ type: 'block', blocker: null });
    const back = g.find('p2', 'hand', V.c3);
    expect(g.legal().some((a) => a.type === 'counter' && a.card === back)).toBe(true);
  });
});
