/** OP04-067 Miss.MerryChristmas(Drophy). */
import { describe, expect, it } from 'vitest';
import { don } from './helpers.ts';
import { damageWith, ids, oppAttack, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-067';

describe('OP04-067 Miss.MerryChristmas(Drophy)', () => {
  it('has [Blocker] and may block', () => {
    const g = oppAttack({ leader: WS_LEADER, characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === g.find('p1', 'characters', ID)),
    ).toBe(true);
  });

  it('[Trigger] DON!! −1: play this card', () => {
    const g = damageWith(ID, { leader: WS_LEADER, costArea: { active: 2, rested: 0 } });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(don(g, 'p1')).toMatchObject({ active: 1, deck: 9 });
  });

  it('[Trigger] not activated: the card goes to the hand and no DON!! is returned', () => {
    const g = damageWith(ID, { leader: WS_LEADER, costArea: { active: 2, rested: 0 } });
    g.act({ type: 'trigger', activate: false });
    expect(ids(g, 'p1', 'hand')).toContain(ID);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(don(g, 'p1').deck).toBe(8);
  });

  it('[Trigger] with no DON!! on your field the cost cannot be paid', () => {
    const g = damageWith(ID, {
      leader: WS_LEADER,
      costArea: { active: 0, rested: 0 },
      donDeck: 10,
    });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
  });
});
