/** OP07-094 Shave. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, V } from './helpers.ts';
import { activate, canPick, CP, damageWith, ids, times, underAttack } from './helpers-op07g4.ts';

const ID = 'OP07-094';

const counter = (p1: object = {}) => {
  const g = underAttack({ hand: [ID], characters: [CP.c3, V.c3], ...p1 });
  activate(g, g.find('p1', 'hand', ID), 'counter');
  return g;
};

describe('OP07-094 Shave', () => {
  it('[Counter]: +2000 power to a Leader or Character during this battle', () => {
    const g = counter();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(ids(g, 'p1', 'characters')).toEqual([CP.c3, V.c3]);
  });

  it('with 10 or more cards in the trash, returns up to 1 of your {CP} Characters to the hand', () => {
    const g = counter({ trash: times(10, V.c1) });
    pick(g, [g.find('p1', 'characters', CP.c3)]); // the power boost
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', CP.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false); // no {CP} type
    pick(g, [g.find('p1', 'characters', CP.c3)]);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c3]);
    expect(hand(g, 'p1')).toEqual([CP.c3]);
  });

  it('the Event itself counts (QA-OP07 Q25): 9 other cards are enough, 8 are not', () => {
    const g = counter({ trash: times(9, V.c1) });
    none(g); // the boost
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', CP.c3))).toBe(true);

    const h = counter({ trash: times(8, V.c1) });
    none(h);
    expectDecision(h, 'counter', 'p1');
    expect(ids(h, 'p1', 'characters')).toEqual([CP.c3, V.c3]);
  });

  it('"up to 1": may return nothing', () => {
    const g = counter({ trash: times(10, V.c1) });
    none(g);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([CP.c3, V.c3]);
  });

  it('[Trigger]: returns up to 1 of your Characters to the hand (any type)', () => {
    const g = damageWith(ID, { characters: [V.c3, CP.c3] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(ids(g, 'p1', 'characters')).toEqual([CP.c3]);
  });
});
