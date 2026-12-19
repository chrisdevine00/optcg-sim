/** OP02-075 Shiki. */
import { describe, expect, it } from 'vitest';
import { don, game, PLAIN_BLUE, PURPLE } from './helpers.ts';
import { damageWith } from './triggers.ts';

const ID = 'OP02-075';
const chars = (g: ReturnType<typeof damageWith>) => g.zone('p1', 'characters').map((c) => c.card);

describe('OP02-075 Shiki', () => {
  it('[Trigger] DON!! -1: plays this card', () => {
    const g = damageWith(ID, { costArea: { active: 2, rested: 0 } });
    g.act({ type: 'trigger', activate: true });
    expect(chars(g)).toEqual([ID]);
    expect(don(g, 'p1')).toMatchObject({ active: 1, deck: 9 });
  });

  it('[Trigger] declined: the card goes to the hand and no DON!! is returned', () => {
    const g = damageWith(ID, { costArea: { active: 2, rested: 0 } });
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toContain(ID);
    expect(chars(g)).toEqual([]);
    expect(don(g, 'p1').deck).toBe(8);
  });

  it('[Trigger] with no DON!! on your field the cost cannot be paid', () => {
    const g = damageWith(ID, { costArea: { active: 0, rested: 0 }, donDeck: 10 });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
  });

  it('has no [On Play]: played from the hand it does nothing', () => {
    const g = game(
      { leader: 'ST04-001', hand: [ID], costArea: { active: 5, rested: 0 }, life: [PURPLE] },
      { leader: PLAIN_BLUE },
    );
    g.act({ type: 'playCard', card: g.find('p1', 'hand', ID) });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2, deck: 5 });
  });
});
