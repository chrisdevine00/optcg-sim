/** OP07-008 Mr. Tanaka. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, p2Attacks, trigGame, V, at } from './helpers-op07g2.ts';

const ID = 'OP07-008';

describe('OP07-008 Mr. Tanaka', () => {
  it('[Trigger]: plays this card', () => {
    const g = trigGame(ID, { characters: [V.c1] });
    g.act({ type: 'trigger', activate: true });
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([ID, V.c1].sort());
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('declining the [Trigger] adds the card to the hand and plays nothing', () => {
    const g = trigGame(ID);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('[Blocker]: can block an attack on the Leader', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] });
    expectDecision(g, 'block', 'p1');
    expect(g.card(at(g, 'p1', 'characters', ID)).keywords).toContain('Blocker');
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', ID)),
    ).toBe(true);
  });
});
