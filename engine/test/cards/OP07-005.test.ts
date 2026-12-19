/** OP07-005 Carina. */
import { describe, expect, it } from 'vitest';
import {
  at,
  choices,
  expectDecision,
  mk,
  p2Attacks,
  pick,
  play,
  none,
  V,
} from './helpers-op07g2.ts';

const ID = 'OP07-005';

describe('OP07-005 Carina', () => {
  it('[On Play]: gives up to 1 opposing Character -2000 power during this turn', () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c3, V.c4] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    // Opposing Characters only.
    expect(choices(g).sort()).toEqual(
      [at(g, 'p2', 'characters', V.c3), at(g, 'p2', 'characters', V.c4)].sort(),
    );
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    expect(g.power(at(g, 'p2', 'characters', V.c4))).toBe(4000);
    expect(g.power(at(g, 'p2', 'characters', V.c3))).toBe(5000);
    g.act({ type: 'endTurn' });
    expect(g.power(at(g, 'p2', 'characters', V.c4))).toBe(6000);
  });

  it('"up to 1": may choose nothing', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    none(g);
    expect(g.power(at(g, 'p2', 'characters', V.c3))).toBe(5000);
  });

  it('[Blocker]: can block an attack on the Leader', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] });
    expectDecision(g, 'block', 'p1');
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', ID)),
    ).toBe(true);
  });

  it('with no opposing Character the effect has no target', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
  });
});
