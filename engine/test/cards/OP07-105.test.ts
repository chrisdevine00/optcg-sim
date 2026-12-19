/** OP07-105 Pythagoras. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, trash, V } from './helpers.ts';
import {
  canPick,
  damageWith,
  EGG,
  ids,
  koByEffect,
  mk,
  times,
  VEGAPUNK_LEADER,
} from './helpers-op07g4.ts';

const ID = 'OP07-105';
const pile = [EGG.c4, EGG.c5, EGG.c1, V.c3, V.c2];

const koed = (p1: object = {}) => {
  const g = mk({ characters: [ID], life: times(2, V.c1), trash: pile, ...p1 });
  koByEffect(g, 'p1', ID);
  return g;
};

describe('OP07-105 Pythagoras', () => {
  it('[On K.O.]: with 2 or less Life cards, plays up to 1 {Egghead} Character with cost 4 or less from your trash rested', () => {
    const g = koed();
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'trash', EGG.c4))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', EGG.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', EGG.c5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p1', 'trash', V.c3))).toBe(false); // not {Egghead}
    expect(canPick(g, g.find('p1', 'trash', ID))).toBe(false); // Pythagoras himself: cost 5
    pick(g, [g.find('p1', 'trash', EGG.c4)]);
    expect(ids(g, 'p1', 'characters')).toEqual([EGG.c4]);
    expect(g.card(g.find('p1', 'characters', EGG.c4)).rested).toBe(true);
  });

  it('boundary: with 3 Life cards nothing is played', () => {
    const g = koed({ life: times(3, V.c1) });
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('"up to 1": may play nothing', () => {
    const g = koed();
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toContain(ID);
  });

  it('with 0 Life cards the effect applies', () => {
    const g = koed({ life: [] });
    pick(g, [g.find('p1', 'trash', EGG.c1)]);
    expect(ids(g, 'p1', 'characters')).toEqual([EGG.c1]);
  });

  it('[Trigger] with [Vegapunk] as Leader: plays this card', () => {
    const g = damageWith(ID, { leader: VEGAPUNK_LEADER });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('[Trigger] with another Leader: nothing is played and the card is trashed', () => {
    const g = damageWith(ID, {});
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
