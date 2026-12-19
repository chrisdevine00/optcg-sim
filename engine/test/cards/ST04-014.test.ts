/** ST04-014 Lead Performer "Disaster". QA-ST01-04 Q61, Q62 (ledger numbers; see the scripting doc). */
import { describe, expect, it } from 'vitest';
import { addMost } from './helpers-a10g3.ts';
import { don, hand, mk, p2Attacks, play, toLife, V } from './helpers-st0109g3.ts';

const ID = 'ST04-014';

describe('ST04-014 Lead Performer "Disaster"', () => {
  it('[Main] draws 1 card, then adds 1 DON!! from the DON!! deck as active', () => {
    const g = mk({ hand: [ID], costArea: { active: 8, rested: 0 } });
    play(g, ID);
    addMost(g);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 4, deck: 1 });
  });

  it('Q61: the draw is mandatory, the DON!! part cannot be done alone (draws even from a 1-card deck)', () => {
    const g = mk({ hand: [ID], deck: [V.c1], costArea: { active: 8, rested: 0 } });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('Q62: with an empty DON!! deck the Event can still be used and still draws', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 4, deck: 0 });
  });

  it('[Trigger] activates its [Main]: draw 1, add 1 DON!! as active', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1], costArea: { active: 8, rested: 0 } });
    toLife(g);
    g.act({ type: 'trigger', activate: true });
    addMost(g);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(don(g, 'p1')).toMatchObject({ active: 9, deck: 1 });
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });
});
