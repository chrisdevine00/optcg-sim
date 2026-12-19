/** OP01-089 Crescent Cutlass. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, trash } from './helpers.ts';
import { AKP_L, BW_L, canPick, counterVs, OTHER_L, useCounter, V } from './helpers-op01g4.ts';

const ID = 'OP01-089';

describe('OP01-089 Crescent Cutlass', () => {
  it('[Counter]: with a {The Seven Warlords of the Sea} Leader, returns up to 1 Character with a cost of 5 or less', () => {
    const g = counterVs({ leader: BW_L, hand: [ID] }, V.c5, { characters: [V.c6] });
    useCounter(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true); // cost 5: the boundary (the attacker)
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(hand(g, 'p2')).toEqual([V.c5]);
    expect(trash(g, 'p1')).toEqual([ID]);
    g.act({ type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3); // the attacker is gone: no damage
  });

  it('QA-OP01 Q73: your own Character may be returned', () => {
    const g = counterVs({ leader: BW_L, hand: [ID], characters: [V.c3] }, V.c5);
    useCounter(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('QA-OP01 Q72: with another Leader type the Event is used and nothing happens', () => {
    for (const leader of [OTHER_L, AKP_L]) {
      const g = counterVs({ leader, hand: [ID] }, V.c5);
      useCounter(g, ID);
      expect(dec(g)?.kind).toBe('counter');
      expect(trash(g, 'p1')).toEqual([ID]);
      expect(g.zone('p2', 'characters')).toHaveLength(1);
    }
  });

  it('"up to 1": may return nothing', () => {
    const g = counterVs({ leader: BW_L, hand: [ID] }, V.c5);
    useCounter(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
