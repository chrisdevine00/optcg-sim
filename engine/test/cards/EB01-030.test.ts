/** EB01-030 Loguetown. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, pick, V } from './helpers.ts';
import { activate, mk, offeredAb, RED_LEADER } from './helpers-eb01g2.ts';
import { damageWith } from './triggers.ts';

const ID = 'EB01-030';
const deck = [V.c1, V.c2, V.c3, V.c4];

describe('EB01-030 Loguetown', () => {
  /** The order options offered (owner, EB-01.18): their labels, by option id. */
  const orderOptions = (g: ReturnType<typeof mk>) => {
    expectDecision(g, 'choose', 'p1');
    return g
      .legal()
      .flatMap((a) =>
        a.type === 'pick' && typeof a.choice === 'object' && a.choice && 'option' in a.choice
          ? [(a.choice as { option: string }).option]
          : [],
      );
  };

  it('owner (EB-01.18, 2026-12-21): the player chooses the order; this Stage first puts the hand card last', () => {
    const g = mk({ leader: RED_LEADER, stage: ID, hand: [V.c5, V.c6], deck });
    activate(g, g.find('p1', 'stage', ID), 'activate');
    expect(orderOptions(g)).toEqual(['0', '1']);
    g.act({ type: 'pick', choice: { option: '0' } });
    pick(g, [g.find('p1', 'hand', V.c5)]);
    expect(g.zone('p1', 'stage')).toEqual([]);
    expect(hand(g, 'p1').sort()).toEqual([V.c6, V.c1, V.c2].sort());
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([V.c3, V.c4, ID, V.c5]);
  });

  it('owner (EB-01.18): the hand card first puts this Stage last', () => {
    const g = mk({ leader: RED_LEADER, stage: ID, hand: [V.c5, V.c6], deck });
    activate(g, g.find('p1', 'stage', ID), 'activate');
    g.act({ type: 'pick', choice: { option: '1' } });
    pick(g, [g.find('p1', 'hand', V.c5)]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([V.c3, V.c4, V.c5, ID]);
    expect(hand(g, 'p1').sort()).toEqual([V.c6, V.c1, V.c2].sort());
  });

  it('with an empty hand the cost cannot be paid', () => {
    const g = mk({ leader: RED_LEADER, stage: ID, hand: [], deck });
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });

  it('the hand card is the only one that leaves: the other hand cards stay, and nothing is drawn without paying', () => {
    const g = mk({ leader: RED_LEADER, stage: ID, hand: [V.c5], deck });
    activate(g, g.find('p1', 'stage', ID), 'activate');
    g.act({ type: 'pick', choice: { option: '0' } });
    pick(g, [g.find('p1', 'hand', V.c5)]);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
    expectDecision(g, 'main', 'p1');
  });

  it('[Trigger] plays this card (as a Stage) when it is revealed from Life', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([ID]);
  });

  it('[Trigger] declined: the card goes to the hand', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toContain(ID);
    expect(g.zone('p1', 'stage')).toEqual([]);
  });
});
