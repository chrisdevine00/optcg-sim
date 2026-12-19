/** OP03-033 Hatchan. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, trash } from './helpers.ts';
import { damageGame, EB_LEADER, RED_LEADER } from './helpers-op03g2.ts';

const ID = 'OP03-033';

describe('OP03-033 Hatchan', () => {
  it('[Trigger] with an {East Blue} Leader: plays this card', () => {
    const g = damageGame(ID, { leader: EB_LEADER });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('QA-OP03 Q14: with another Leader the [Trigger] may still be activated; the card is trashed, not played', () => {
    const g = damageGame(ID, { leader: RED_LEADER });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(true);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('not activating the [Trigger] adds the card to the hand (either Leader)', () => {
    const g = damageGame(ID, { leader: EB_LEADER });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('has no [On Play] or other effect: nothing is asked after it is played', () => {
    const g = damageGame(ID, { leader: EB_LEADER });
    g.act({ type: 'trigger', activate: true });
    expect(dec(g)?.kind).not.toBe('choose');
    expectDecision(g, 'main', 'p2');
  });
});
