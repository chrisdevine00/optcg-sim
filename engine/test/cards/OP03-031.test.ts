/** OP03-031 Pearl: [Blocker] only (no script; the keyword comes from the verified override). */
import { describe, expect, it } from 'vitest';
import { expectDecision } from './helpers.ts';
import { RED_LEADER, V } from './helpers-op03g2.ts';
import { canBlockWith, p2Attacks } from './helpers-a09g1.ts';

const ID = 'OP03-031';

describe('OP03-031 Pearl', () => {
  it('has [Blocker]: it may be declared as the blocker of an attack', () => {
    const g = p2Attacks({ leader: RED_LEADER, characters: [ID] }, V.c4, [V.c4]);
    expectDecision(g, 'block', 'p1');
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });

  it('a rested Pearl cannot block', () => {
    const g = p2Attacks({ leader: RED_LEADER, characters: [{ card: ID, rested: true }] }, V.c4, [
      V.c4,
    ]);
    expectDecision(g, 'block', 'p1');
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(false);
  });
});
