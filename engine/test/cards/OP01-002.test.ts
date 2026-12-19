/** OP01-002 Trafalgar Law (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, V, don } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP01-002';
const AB = 'activate';
const RED1 = 'OP01-010'; // red, cost 1
const RED3 = 'OP01-023'; // red, cost 3
const PURPLE3 = V.c3; // purple, cost 3
const PURPLE6 = V.c6; // purple, cost 6
const five = [RED1, RED1, RED1, RED1, RED1];
const start = (chars: string[] = five, handCards: string[] = [PURPLE3, RED3, PURPLE6]) =>
  mk({ leader: ID, characters: chars, hand: handCards }, { characters: [V.c1] });

describe('OP01-002 Trafalgar Law', () => {
  it('with 5 Characters: return 1 to the owner hand, then play a Character cost 5 or less of a different color', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'characters', RED1)]);
    expectDecision(g, 'choose', 'p1');
    // The returned card is red: only the non-red cost 5 or less Character qualifies.
    expect(canPick(g, g.find('p1', 'hand', PURPLE3))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', RED3))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', PURPLE6))).toBe(false);
    pick(g, [g.find('p1', 'hand', PURPLE3)]);
    expect(g.zone('p1', 'characters')).toHaveLength(5);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(PURPLE3);
    expect(hand(g, 'p1')).toContain(RED1);
  });

  it('costs 2 DON!! and is Once Per Turn', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'characters', RED1)]);
    none(g);
    expect(don(g, 'p1').rested).toBe(2);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });

  it('with fewer than 5 Characters nothing happens, but the ability is still spent (colon-less If)', () => {
    const g = start([RED1, RED1, RED1, RED1]);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(true);
    activate(g, g.leader('p1'), AB);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p1', 'characters')).toHaveLength(4);
    expect(don(g, 'p1').rested).toBe(2);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });

  it('"up to 1": the play may be declined, the Character stays returned', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'characters', RED1)]);
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(4);
    expect(hand(g, 'p1')).toContain(RED1);
  });

  it('the return is mandatory: no Character can be left out of the choice by declining', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    expect(g.legal().some((a) => a.type === 'done')).toBe(false);
  });
});
