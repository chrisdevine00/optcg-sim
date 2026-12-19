/** OP01-106 Basil Hawkins. */
import { describe, expect, it } from 'vitest';
import { addMost, don, expectDecision, option, play } from './helpers.ts';
import { dn, mk } from './helpers-op06g3.ts';
import { damageWith } from './triggers.ts';

const ID = 'OP01-106';

describe('OP01-106 Basil Hawkins', () => {
  it('[On Play] adds up to 1 DON!! from the DON!! deck, rested', () => {
    const g = mk({ hand: [ID], costArea: dn(5) });
    play(g, ID);
    const d = don(g, 'p1');
    // the play cost (4) rests 4 active DON!!
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ rested: d.rested + 1, deck: d.deck - 1 });
  });

  it('"up to 1": may add nothing', () => {
    const g = mk({ hand: [ID], costArea: dn(5) });
    play(g, ID);
    const d = don(g, 'p1');
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ rested: d.rested, deck: d.deck });
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = mk({ hand: [ID], costArea: dn(10) });
    play(g, ID);
    expect(don(g, 'p1').deck).toBe(0);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('[Trigger] play this card: it enters play and its [On Play] adds a rested DON!!', () => {
    const g = damageWith(ID);
    const before = don(g, 'p1');
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ rested: before.rested + 1, deck: before.deck - 1 });
  });

  it('declining the [Trigger] adds it to the hand with no DON!! added', () => {
    const g = damageWith(ID);
    const before = don(g, 'p1');
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([ID]);
    expect(don(g, 'p1').deck).toBe(before.deck);
    expectDecision(g, 'main', 'p2');
  });
});
