/** P-010 Kaido. */
import { describe, expect, it } from 'vitest';
import { dn, mk, V } from './helpers-st0109g6.ts';
import { don } from './helpers.ts';

const ID = 'P-010';

describe('P-010 Kaido', () => {
  it('[End of Your Turn]: adds 1 DON!! from the DON!! deck and sets it as active', () => {
    const g = mk({ characters: [ID], costArea: dn(4, 2) });
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 2, deck: 4 });
    g.act({ type: 'endTurn' });
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 2, deck: 3 });
  });

  it('is not an "up to": no choice is asked', () => {
    const g = mk({ characters: [ID], costArea: dn(4) });
    g.act({ type: 'endTurn' });
    expect(g.decider).toBe('p2');
    expect(don(g, 'p1').active).toBe(5);
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = mk({ characters: [ID], costArea: dn(10) });
    g.act({ type: 'endTurn' });
    expect(don(g, 'p1')).toMatchObject({ active: 10, deck: 0 });
  });

  it("does not fire at the end of the opponent's turn", () => {
    const g = mk(
      { characters: [ID], costArea: dn(4) },
      { characters: [V.c1] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'endTurn' });
    // Only the DON!! phase of p1's next turn added 2 (6 -> 4); P-010 added nothing.
    expect(don(g, 'p1').deck).toBe(4);
  });

  it('two copies each add 1 DON!!', () => {
    const g = mk({ characters: [ID, ID], costArea: dn(4) });
    g.act({ type: 'endTurn' });
    while (g.decider === 'p1') g.act(g.legal().find((a) => a.type === 'order')!);
    expect(don(g, 'p1').active).toBe(6);
  });
});
