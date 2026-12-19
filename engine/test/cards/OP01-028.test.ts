/** OP01-028 Green Star Rafflesia. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, trash } from './helpers.ts';
import { canPick, choose, counterVs, triggerVs, useCounter, V } from './helpers-op01g2.ts';

const ID = 'OP01-028';

describe('OP01-028 Green Star Rafflesia', () => {
  it('[Counter]: up to 1 opposing Leader or Character gets -2000 power during this turn (here the attacker)', () => {
    const g = counterVs({ hand: [ID] }, V.c5, { characters: [V.c1] });
    const atk = g.find('p2', 'characters', V.c5);
    useCounter(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    choose(g, atk);
    expect(g.power(atk)).toBe(5000);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('the lowering can make the attacker lose the battle (6000 -> 4000 against the 5000 Leader)', () => {
    const g = counterVs({ hand: [ID] }, V.c4, {});
    const atk = g.find('p2', 'characters', V.c4);
    useCounter(g, ID);
    choose(g, atk);
    expect(g.power(atk)).toBe(4000);
    g.act({ type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3); // 4000 < 5000: no damage
  });

  it('the Leader can be chosen too, and "up to 1" may be declined', () => {
    const g = counterVs({ hand: [ID] }, V.c5);
    useCounter(g, ID);
    choose(g, g.leader('p2'));
    expect(g.power(g.leader('p2'))).toBe(3000);
    const h = counterVs({ hand: [ID] }, V.c5);
    useCounter(h, ID);
    none(h);
    expect(h.power(h.find('p2', 'characters', V.c5))).toBe(7000);
  });

  it("[Trigger]: activates this card's [Counter] effect", () => {
    const g = triggerVs(ID);
    const atk = g.find('p2', 'characters', V.c5);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    choose(g, atk);
    expect(g.power(atk)).toBe(5000);
  });
});
