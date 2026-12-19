/** OP01-086 Overheat. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, trash } from './helpers.ts';
import {
  canPick,
  choose,
  counterVs,
  restedCard,
  triggerVs,
  useCounter,
  V,
} from './helpers-op01g4.ts';

const ID = 'OP01-086';

describe('OP01-086 Overheat', () => {
  it('[Counter]: +4000 to a Leader for the battle, then returns up to 1 active Character with a cost of 3 or less', () => {
    const g = counterVs({ hand: [ID] }, V.c5, {
      characters: [V.c3, V.c4, restedCard(V.c2)],
    });
    useCounter(g, ID);
    expectDecision(g, 'choose', 'p1');
    choose(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true); // cost 3: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 4
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // rested
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // the (rested, cost 5) attacker
    choose(g, g.find('p2', 'characters', V.c3));
    expect(hand(g, 'p2')).toEqual([V.c3]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('QA-OP01 Q67: your own Character may be returned (the one that took the +4000 too)', () => {
    const g = counterVs({ hand: [ID], characters: [V.c3, V.c4] }, V.c5);
    useCounter(g, ID);
    choose(g, g.find('p1', 'characters', V.c3));
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(false); // cost 4
    choose(g, g.find('p1', 'characters', V.c3));
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('QA-OP01 Q68: returning the attacker ends the battle without a Damage Step', () => {
    const g = counterVs({ hand: [ID] }, V.c3, {}, () => {});
    const atk = g.find('p2', 'characters', V.c3);
    // Stand-in for an attacker that is still active (an attacker is rested by attacking).
    const raw = g.state as unknown as { cards: Record<string, { rested: boolean }> };
    raw.cards[atk] = { ...raw.cards[atk]!, rested: false };
    g.power(g.leader('p1'));
    useCounter(g, ID);
    none(g);
    choose(g, atk);
    expect(hand(g, 'p2')).toEqual([V.c3]);
    g.act({ type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(dec(g)?.kind).toBe('main');
  });

  it('"up to 1": the +4000 and the return may each be declined', () => {
    const g = counterVs({ hand: [ID] }, V.c5, { characters: [V.c1] });
    useCounter(g, ID);
    none(g);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('[Trigger]: returns up to 1 Character with a cost of 4 or less to its owner\'s hand', () => {
    const g = triggerVs(ID, { characters: [V.c4, V.c6] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(true); // cost 4: the boundary
    expect(canPick(g, g.find('p1', 'characters', V.c6))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // cost 5
    pick(g, [g.find('p1', 'characters', V.c4)]);
    expect(hand(g, 'p1')).toContain(V.c4);
  });
});
