/** OP01-037 Kawamatsu. */
import { describe, expect, it } from 'vitest';
import { dec, hand, play } from './helpers.ts';
import { mk, triggerVs, V } from './helpers-op01g2.ts';

const ID = 'OP01-037';

describe('OP01-037 Kawamatsu', () => {
  it('[Trigger]: play this card (it enters the field active, not your hand)', () => {
    const g = triggerVs(ID);
    g.act({ type: 'trigger', activate: true });
    const c = g.zone('p1', 'characters').find((x) => x.card === ID);
    expect(c).toBeDefined();
    expect(c!.rested).toBe(false);
    expect(hand(g, 'p1')).not.toContain(ID);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('declining the [Trigger] adds the card to your hand', () => {
    const g = triggerVs(ID);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toContain(ID);
    expect(g.zone('p1', 'characters').map((c) => c.card)).not.toContain(ID);
  });

  it('with a full field the [Trigger] still plays it (a Character is trashed to make room)', () => {
    const g = triggerVs(ID, { characters: [V.c1, V.c2, V.c3, V.c4, V.c5] });
    g.act({ type: 'trigger', activate: true });
    // Either the engine asks which Character to trash, or it has already placed Kawamatsu.
    if (dec(g)?.kind === 'choose') {
      const pickAct = g.legal().find((a) => a.type === 'pick');
      g.act(pickAct!);
    }
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(ID);
    expect(g.zone('p1', 'characters')).toHaveLength(5);
  });

  it('played from hand it has no effect to run (only a [Trigger], no [On Play])', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });
});
