/** OP08-068 Charlotte Perospero. */
import { describe, expect, it } from 'vitest';
import { addMost, dec, don, option } from './helpers.ts';
import { koBy } from './helpers-w3s.ts';
import { damageWith } from './triggers.ts';
import { idsOf, mk, PLAIN_PURPLE, V } from './helpers-op08g3.ts';

const ID = 'OP08-068';

describe('OP08-068 Charlotte Perospero', () => {
  it('[On K.O.] adds up to 1 DON!! from the DON!! deck, rested', () => {
    const g = mk({ characters: [ID], costArea: { active: 3, rested: 0 } });
    koBy(g, 'p1', ID, 'p2');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
  });

  it('"up to 1": may add nothing', () => {
    const g = mk({ characters: [ID], costArea: { active: 3, rested: 0 } });
    koBy(g, 'p1', ID, 'p2');
    option(g, '0');
    expect(don(g, 'p1').deck).toBe(7);
  });

  it("another Character being K.O.'d adds nothing", () => {
    const g = mk({ characters: [ID, V.c1], costArea: { active: 3, rested: 0 } });
    koBy(g, 'p1', V.c1, 'p2');
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1').deck).toBe(7);
  });

  it('[Trigger] DON!! −1: play this card', () => {
    const g = damageWith(ID, { leader: PLAIN_PURPLE, costArea: { active: 2, rested: 0 } });
    g.act({ type: 'trigger', activate: true });
    expect(idsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(don(g, 'p1')).toMatchObject({ active: 1, deck: 9 });
  });

  it('[Trigger] not activated: the card goes to your hand and no DON!! is returned', () => {
    const g = damageWith(ID, { leader: PLAIN_PURPLE, costArea: { active: 2, rested: 0 } });
    g.act({ type: 'trigger', activate: false });
    expect(idsOf(g, 'p1', 'hand')).toContain(ID);
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
    expect(don(g, 'p1').deck).toBe(8);
  });

  it('[Trigger] with no DON!! on your field the cost cannot be paid: it is not played', () => {
    const g = damageWith(ID, {
      leader: PLAIN_PURPLE,
      costArea: { active: 0, rested: 0 },
      donDeck: 10,
    });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
    g.act({ type: 'trigger', activate: false });
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
  });
});
