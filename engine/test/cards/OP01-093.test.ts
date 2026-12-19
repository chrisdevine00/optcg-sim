/** OP01-093 Ulti. */
import { describe, expect, it } from 'vitest';
import { accept, addMost, decline, don, expectDecision, play } from './helpers.ts';
import { AKP_L, mk, OTHER_L } from './helpers-op01g4.ts';

const ID = 'OP01-093';

describe('OP01-093 Ulti', () => {
  it('[On Play] (1): resting 1 DON!! adds up to 1 DON!! from the DON!! deck, rested', () => {
    const g = mk({ hand: [ID], costArea: { active: 6, rested: 0 } });
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 0, deck: 4 });
    play(g, ID);
    accept(g);
    addMost(g);
    // Ulti's cost 2 and the (1) are rested, the new DON!! enters rested.
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 4, deck: 3 });
    expectDecision(g, 'main', 'p1');
  });

  it('the cost may be declined: nothing is rested and no DON!! is added', () => {
    const g = mk({ hand: [ID], costArea: { active: 6, rested: 0 } });
    play(g, ID);
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 2, deck: 4 });
  });

  it('QA-OP01 Q76: playable when the (1) cannot be paid (no active DON!! left): no prompt', () => {
    const g = mk({ hand: [ID], costArea: { active: 2, rested: 0 } });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(don(g, 'p1').deck).toBe(8);
  });

  it('QA-OP01 Q75: with an empty DON!! deck the cost may be paid and nothing is added', () => {
    const g = mk({ hand: [ID], costArea: { active: 10, rested: 0 } });
    expect(don(g, 'p1').deck).toBe(0);
    play(g, ID);
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 7, rested: 3, deck: 0 });
  });

  it('works with any Leader (no type condition)', () => {
    for (const leader of [OTHER_L, AKP_L]) {
      const g = mk({ leader, hand: [ID], costArea: { active: 6, rested: 0 } });
      play(g, ID);
      accept(g);
      addMost(g);
      expect(don(g, 'p1').deck).toBe(3);
    }
  });
});
