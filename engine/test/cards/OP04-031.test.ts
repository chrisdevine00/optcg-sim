/** OP04-031 Donquixote Doflamingo (10 cost). */
import { describe, expect, it } from 'vitest';
import { at, canPick, dec, mk, none, pick, play, rested, V, type G } from './helpers-op04g2.ts';

const ID = 'OP04-031';

describe('OP04-031 Donquixote Doflamingo', () => {
  const start = () =>
    mk(
      { hand: [ID] },
      {
        leader: { card: 'ST03-001', rested: true },
        characters: [rested(V.c1), rested(V.c2), rested(V.c3), rested(V.c4), V.c5],
      },
    );
  const isRested = (g: G, card: string) => g.card(at(g, 'p2', 'characters', card)).rested;

  it('[On Play]: only rested Leader and Character cards of your opponent can be chosen, by the controller (Q21)', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c5))).toBe(false); // active
    expect(canPick(g, at(g, 'p1', 'characters', ID))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(false);
  });

  it('up to a total of 3 stay rested in their next Refresh Phase; the others become active (Q22: 3 Characters)', () => {
    const g = start();
    play(g, ID);
    pick(g, [
      at(g, 'p2', 'characters', V.c1),
      at(g, 'p2', 'characters', V.c2),
      at(g, 'p2', 'characters', V.c3),
    ]);
    expect(dec(g)?.kind).toBe('main');
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c1)).toBe(true);
    expect(isRested(g, V.c2)).toBe(true);
    expect(isRested(g, V.c3)).toBe(true);
    expect(isRested(g, V.c4)).toBe(false);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });

  it('the Leader counts toward the total of 3 (Leader + 2 Characters)', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.leader('p2'), at(g, 'p2', 'characters', V.c1), at(g, 'p2', 'characters', V.c2)]);
    expect(dec(g)?.kind).toBe('main'); // a 4th cannot be chosen
    g.act({ type: 'endTurn' });
    expect(g.card(g.leader('p2')).rested).toBe(true);
    expect(isRested(g, V.c1)).toBe(true);
    expect(isRested(g, V.c2)).toBe(true);
    expect(isRested(g, V.c3)).toBe(false);
  });

  it('"up to": may choose fewer, or none', () => {
    const g = start();
    play(g, ID);
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c4)).toBe(true);
    expect(isRested(g, V.c1)).toBe(false);
    const h = start();
    play(h, ID);
    none(h);
    h.act({ type: 'endTurn' });
    expect(isRested(h, V.c4)).toBe(false);
    expect(h.card(h.leader('p2')).rested).toBe(false);
  });

  it('only the next Refresh Phase is affected', () => {
    const g = start();
    play(g, ID);
    pick(g, [at(g, 'p2', 'characters', V.c1)]);
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c1)).toBe(true);
    g.act({ type: 'endTurn' }); // p2 ends; p1 plays on; the card is p2's and refreshes next time
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c1)).toBe(false);
  });

  it('Q20: a chosen card that becomes active again before the Refresh Phase is not rested afterwards', () => {
    const g = start();
    play(g, ID);
    const c1 = at(g, 'p2', 'characters', V.c1);
    pick(g, [c1]);
    // Stand-in for another effect setting it active during this turn.
    const raw = g.state as unknown as { cards: Record<string, { rested: boolean }> };
    raw.cards[c1] = { ...raw.cards[c1]!, rested: false };
    g.act({ type: 'endTurn' });
    expect(g.card(c1).rested).toBe(false);
  });
});
