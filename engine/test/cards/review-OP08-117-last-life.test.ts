/**
 * Review m6b-OP-08 (finding R2): OP08-117 Burn Blade's [Trigger] cost "You may add 1 card from the top of your
 * Life cards to your hand" when the damaged card (Burn Blade itself) was the only Life card. The
 * revealed card is no longer one of your Life cards (CR 4-6-3), so the cost cannot be paid and
 * nothing follows. The engine keeps the revealed card in the Life zone while the [Trigger] is
 * offered, so these tests pin that it is not used to pay the cost, and that the Life count read by
 * a [Trigger] (OP08-111 "2 or less Life cards") excludes it.
 */
import { describe, expect, it } from 'vitest';
import { hand } from './helpers.ts';
import { triggerGame, V } from './helpers-op08g4.ts';

const ID = 'OP08-117';
const life = (g: ReturnType<typeof triggerGame>) => g.zone('p1', 'life').map((c) => c.card);

describe('review m6b-OP-08: a [Trigger] does not count its own revealed card as Life', () => {
  it.fails(
    'OP08-117 as the only Life card: the [Trigger] cannot be activated (its cost is unpayable)',
    () => {
      const g = triggerGame(ID, { hand: [V.c3], life: [ID] });
      expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
    },
  );

  it.fails('OP08-117 as the only Life card: activating it raises no Anomaly', () => {
    const g = triggerGame(ID, { hand: [V.c3], life: [ID] });
    g.act({ type: 'trigger', activate: true });
    expect(g.eventsOfType('Anomaly')).toEqual([]);
  });

  it('OP08-117 as the only Life card: activating pays nothing and moves nothing to Life', () => {
    const g = triggerGame(ID, { hand: [V.c3], life: [ID] });
    g.act({ type: 'trigger', activate: true });
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    expect(life(g)).toEqual([]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('OP08-117 with one other Life card: the cost takes that card, not Burn Blade', () => {
    const g = triggerGame(ID, { hand: [], life: [ID, V.c1] });
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toContain(V.c1);
    expect(hand(g, 'p1')).not.toContain(ID);
  });

  it('OP08-111 revealed from 3 Life: 2 remain, so "2 or less Life cards" holds and it is played', () => {
    const g = triggerGame('OP08-111', { hand: [V.c3], life: ['OP08-111', V.c1, V.c2] });
    g.act({ type: 'trigger', activate: true });
    g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual(['OP08-111']);
  });

  it('OP08-111 revealed from 4 Life: 3 remain, so it is not played', () => {
    const g = triggerGame('OP08-111', { hand: [V.c3], life: ['OP08-111', V.c1, V.c2, V.c4] });
    g.act({ type: 'trigger', activate: true });
    g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.zone('p1', 'characters')).toEqual([]);
  });
});
