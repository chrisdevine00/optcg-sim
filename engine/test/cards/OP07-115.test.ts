/** OP07-115 I Re-Quasar Helllp!! */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, trash, V } from './helpers.ts';
import { activate, canPick, damageWith, EGG, ids, times, underAttack } from './helpers-op07g4.ts';

const ID = 'OP07-115';

const counter = (p1: object = {}) => {
  const g = underAttack({ hand: [ID], characters: [V.c3], life: times(2, V.c1), ...p1 });
  activate(g, g.find('p1', 'hand', ID), 'counter');
  return g;
};

describe('OP07-115 I Re-Quasar Helllp!!', () => {
  it('[Counter]: with 2 or less Life cards, +3000 power to a Leader or Character during this battle', () => {
    const g = counter();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(8000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the Leader may be boosted; 0 Life cards also qualifies', () => {
    const g = counter({ life: [] });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('boundary: with 3 Life cards nothing is boosted', () => {
    const g = counter({ life: times(3, V.c1) });
    expectDecision(g, 'counter', 'p1');
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('"up to 1": may boost nothing', () => {
    const g = counter();
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: plays up to 1 {Egghead} Character with cost 5 or less from your trash', () => {
    const g = damageWith(ID, { trash: [EGG.c5, EGG.c6, EGG.c1, V.c3] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'trash', EGG.c5))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', EGG.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', EGG.c6))).toBe(false); // cost 6
    expect(canPick(g, g.find('p1', 'trash', V.c3))).toBe(false); // not {Egghead}
    pick(g, [g.find('p1', 'trash', EGG.c5)]);
    expect(ids(g, 'p1', 'characters')).toEqual([EGG.c5]);
    expect(g.card(g.find('p1', 'characters', EGG.c5)).rested).toBe(false); // played active
    expect(trash(g, 'p1')).toContain(ID);
  });

  it('[Trigger] "up to 1": may play nothing', () => {
    const g = damageWith(ID, { trash: [EGG.c5] });
    g.act({ type: 'trigger', activate: true });
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });
});
