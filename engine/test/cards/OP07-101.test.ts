/** OP07-101 Shaka. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, trash, V } from './helpers.ts';
import { damageWith, game, ids, PLAIN_BLUE, rested, VEGAPUNK_LEADER } from './helpers-op07g4.ts';

const ID = 'OP07-101';

/** p2's V.c7 attacks p1's Leader; p1 owes the block decision. */
const attacked = (p1chars: (string | { card: string; rested: boolean })[]) => {
  const g = game(
    { leader: 'OP17-058', characters: p1chars },
    { leader: PLAIN_BLUE, characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
  return g;
};

describe('OP07-101 Shaka', () => {
  it('[Blocker]: may be declared as the blocker', () => {
    const g = attacked([ID]);
    expectDecision(g, 'block', 'p1');
    const shaka = g.find('p1', 'characters', ID);
    expect(g.card(shaka).keywords).toContain('Blocker');
    expect(g.isLegal({ type: 'block', blocker: shaka, player: 'p1' })).toBe(true);
  });

  it('a rested Shaka cannot block', () => {
    const g = attacked([rested(ID)]);
    expect(
      g.isLegal({ type: 'block', blocker: g.find('p1', 'characters', ID), player: 'p1' }),
    ).toBe(false);
  });

  it('[Trigger] with [Vegapunk] as Leader: plays this card', () => {
    const g = damageWith(ID, { leader: VEGAPUNK_LEADER });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('[Trigger] with another Leader: nothing is played and the card is trashed', () => {
    const g = damageWith(ID, {});
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('[Trigger] may be declined: the card goes to the hand', () => {
    const g = damageWith(ID, { leader: VEGAPUNK_LEADER });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });
});
