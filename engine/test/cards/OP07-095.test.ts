/** OP07-095 Iron Body. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, V } from './helpers.ts';
import { activate, damageWith, times, underAttack } from './helpers-op07g4.ts';

const ID = 'OP07-095';

const counter = (p1: object = {}) => {
  const g = underAttack({ hand: [ID], characters: [V.c3], ...p1 });
  activate(g, g.find('p1', 'hand', ID), 'counter');
  expectDecision(g, 'choose', 'p1');
  return g;
};

describe('OP07-095 Iron Body', () => {
  it('[Counter]: +4000 power to a Leader or Character during this battle', () => {
    const g = counter();
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('with 10 or more cards in the trash (the Event counts), that card gains an additional +2000', () => {
    const g = counter({ trash: times(9, V.c1) });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(11000);
  });

  it('boundary: with 8 other cards in the trash (9 with the Event) it is +4000 only', () => {
    const g = counter({ trash: times(8, V.c1) });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('"that card": the extra +2000 goes to the same Character, not to the Leader', () => {
    const g = counter({ trash: times(9, V.c1) });
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(11000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": choosing nothing boosts nothing, even with 10 cards in the trash', () => {
    const g = counter({ trash: times(10, V.c1) });
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('[Trigger]: up to 1 Leader or Character gains +1000 power during this turn', () => {
    const g = damageWith(ID, { characters: [V.c3] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
  });
});
