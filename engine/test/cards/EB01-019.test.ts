/** EB01-019 Off-White. */
import { describe, expect, it } from 'vitest';
import { endCounter, none, pick, V, hand } from './helpers.ts';
import { counterGame, DP, ids, offeredPicks } from './helpers-eb01g1.ts';
import { settleOrder } from './helpers-robin.ts';

const ID = 'EB01-019';
const deck = [V.c4, DP.c3, V.c3, DP.c5, V.c2, V.c1];
const start = (extra: object = {}) =>
  counterGame(ID, { leader: 'ST01-001', hand: [ID], deck, ...extra }, []);

describe('EB01-019 Off-White', () => {
  it('[Counter]: +4000 to my Leader this battle, then adds a {Donquixote Pirates} Character from the top 3', () => {
    const g = start();
    // the boost target is asked first
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(offeredPicks(g)).toEqual([g.find('p1', 'deck', DP.c3)]);
    pick(g, [g.find('p1', 'deck', DP.c3)]);
    settleOrder(g);
    expect(hand(g, 'p1')).toEqual([DP.c3]);
    expect(g.zone('p1', 'deck')).toHaveLength(5);
  });

  it('the {Donquixote Pirates} card at position 4 is out of reach (only 3 are looked at)', () => {
    const g = start();
    pick(g, [g.leader('p1')]);
    expect(offeredPicks(g)).not.toContain(g.find('p1', 'deck', DP.c5));
  });

  it('"up to 1" for both: the boost may be skipped and nothing taken', () => {
    const g = start();
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    none(g);
    settleOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(ids(g, 'p1', 'deck').slice(-3).sort()).toEqual([V.c3, DP.c3, V.c4].sort());
  });

  it('the +4000 ends with the battle', () => {
    const g = start();
    pick(g, [g.leader('p1')]);
    none(g);
    settleOrder(g);
    endCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the boost can go to a Character instead of the Leader', () => {
    const g = counterGame(ID, { leader: 'ST01-001', hand: [ID], deck, characters: [V.c1] }, []);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(7000);
  });
});
