/** ST01-001 Monkey.D.Luffy (Leader). */
import { describe, expect, it } from 'vitest';
import { don, game, pick, PLAIN_BLUE, V } from './helpers.ts';
import { activate, offeredAb, offeredPicks } from './helpers-eb01g1.ts';

const ID = 'ST01-001';
const A = 'give-don';

const start = (chars: Parameters<typeof game>[0]['characters'], active = 3, rested = 2) =>
  game({ leader: ID, characters: chars, costArea: { active, rested } }, { leader: PLAIN_BLUE });

describe('ST01-001 Monkey.D.Luffy', () => {
  it('[Activate: Main] [Once Per Turn]: gives 1 rested DON!! to a Character', () => {
    const g = start([V.c1]);
    activate(g, g.leader('p1'), A);
    expect(offeredPicks(g).sort()).toEqual(
      [g.leader('p1'), g.find('p1', 'characters', V.c1)].sort(),
    );
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
  });

  it('can give the DON!! to this Leader', () => {
    const g = start([V.c1]);
    activate(g, g.leader('p1'), A);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('is Once Per Turn', () => {
    const g = start([V.c1]);
    activate(g, g.leader('p1'), A);
    pick(g, [g.leader('p1')]);
    expect(offeredAb(g, g.leader('p1'), A)).toBe(false);
  });

  it('Q1: a DON!! already given to a Character is not a rested DON!!: with none rested nothing is given', () => {
    const g = start([{ card: V.c1, don: 2 }], 3, 0);
    activate(g, g.leader('p1'), A);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(2);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });

  it('Q2: the target may be rested or active (the given DON!! orientation does not matter)', () => {
    const g = start([{ card: V.c1, rested: true }]);
    activate(g, g.leader('p1'), A);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(1);
  });
});
