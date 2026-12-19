/** OP01-082 Monet. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, play } from './helpers.ts';
import { mk, triggerVs } from './helpers-op01g4.ts';

const ID = 'OP01-082';

describe('OP01-082 Monet', () => {
  it('[Trigger]: plays this card', () => {
    const g = triggerVs(ID);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(hand(g, 'p1')).not.toContain(ID);
  });

  it('declining the [Trigger] adds it to the hand and plays nothing', () => {
    const g = triggerVs(ID);
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(hand(g, 'p1')).toContain(ID);
  });

  it('has no other effect: played from hand it asks nothing', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });
});
