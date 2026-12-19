/** EB01-010 There's No Way You Could Defeat Me!!. */
import { describe, expect, it } from 'vitest';
import { none, pick, V } from './helpers.ts';
import { counterGame, offeredPicks } from './helpers-eb01g1.ts';
import { buff } from './helpers-op11g1.ts';
import { triggerHit } from './helpers-robin.ts';

const ID = 'EB01-010';

describe("EB01-010 There's No Way You Could Defeat Me!!", () => {
  it('[Counter]: K.O.s an opponent Character with 6000 base power or less', () => {
    const g = counterGame(ID, { leader: 'ST01-001', hand: [ID] }, [V.c4, V.c6]);
    expect(offeredPicks(g)).toEqual([g.find('p2', 'characters', V.c4)]);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c4]);
  });

  it('boundary: 7000 base power (7000 attacker) is not a target; 8000 neither', () => {
    const g = counterGame(ID, { leader: 'ST01-001', hand: [ID] }, [V.c6]);
    expect(offeredPicks(g)).toEqual([]);
  });

  it('"up to 1": may be left empty', () => {
    const g = counterGame(ID, { leader: 'ST01-001', hand: [ID] }, [V.c3]);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('base power, not current power: a Character buffed above 6000 is still a target', () => {
    const g = counterGame(ID, { leader: 'ST01-001', hand: [ID] }, [V.c3]);
    buff(g, g.find('p2', 'characters', V.c3), 3000, 'p2', 4);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(8000);
    expect(offeredPicks(g)).toEqual([g.find('p2', 'characters', V.c3)]);
  });

  it('[Trigger]: K.O.s an opponent Character with 5000 base power or less (6000 is out)', () => {
    const g = triggerHit(ID, {}, [V.c3, V.c4]);
    g.act({ type: 'trigger', activate: true });
    expect(offeredPicks(g)).toEqual([g.find('p2', 'characters', V.c3)]);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c3]);
  });
});
