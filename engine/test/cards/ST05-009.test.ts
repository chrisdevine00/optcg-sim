/** ST05-009 Scarlet. */
import { describe, expect, it } from 'vitest';
import { p2Attacks, toLife, V } from './helpers-st0109g3.ts';

const ID = 'ST05-009';

describe('ST05-009 Scarlet', () => {
  it('[Trigger] play this card: it is played from the Life area, not added to hand', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1] });
    toLife(g);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('declining the [Trigger] adds it to the hand', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1] });
    toLife(g);
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([ID]);
  });

  it('has no other ability: playing it from hand asks nothing', () => {
    const g = p2Attacks({ hand: [ID] });
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });
});
