/** OP07-016 Galaxy Wink. */
import { describe, expect, it } from 'vitest';
import {
  at,
  choices,
  expectDecision,
  mk,
  none,
  pick,
  play,
  REV3,
  REV5,
  trigGame,
  V,
} from './helpers-op07g2.ts';

const ID = 'OP07-016';
const start = () => {
  const g = mk({ hand: [ID], characters: [REV5, V.c1, REV3] }, { characters: [V.c3, V.c4] });
  play(g, ID);
  return g;
};

describe('OP07-016 Galaxy Wink', () => {
  it('[Main]: +2000 power to a [Revolutionary Army] Character, then -1000 power to an opposing Character', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    // Revolutionary Army Characters only: not the other Character, not the Leader.
    expect(choices(g).sort()).toEqual(
      [at(g, 'p1', 'characters', REV5), at(g, 'p1', 'characters', REV3)].sort(),
    );
    pick(g, [at(g, 'p1', 'characters', REV5)]);
    expect(g.power(at(g, 'p1', 'characters', REV5))).toBe(8000);
    expect(choices(g)).toHaveLength(2); // opposing Characters only
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(g.power(at(g, 'p2', 'characters', V.c3))).toBe(4000);
    g.act({ type: 'endTurn' });
    expect(g.power(at(g, 'p1', 'characters', REV5))).toBe(6000);
    expect(g.power(at(g, 'p2', 'characters', V.c3))).toBe(5000);
  });

  it('the two halves are independent "up to 1": either may be left empty', () => {
    const g = start();
    none(g);
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    expect(g.power(at(g, 'p2', 'characters', V.c4))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', REV5))).toBe(6000);
    const h = start();
    pick(h, [at(h, 'p1', 'characters', REV3)]);
    none(h);
    expect(h.power(at(h, 'p1', 'characters', REV3))).toBe(7000);
  });

  it('with no [Revolutionary Army] Character the -1000 half still happens', () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c3] });
    play(g, ID);
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(g.power(at(g, 'p2', 'characters', V.c3))).toBe(4000);
  });

  it("[Trigger]: activates this card's [Main] effect", () => {
    const g = trigGame(ID, { characters: [REV5] }, [V.c3]);
    g.act({ type: 'trigger', activate: true });
    pick(g, [at(g, 'p1', 'characters', REV5)]);
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(g.power(at(g, 'p1', 'characters', REV5))).toBe(8000);
    expect(g.power(at(g, 'p2', 'characters', V.c3))).toBe(4000);
  });
});
