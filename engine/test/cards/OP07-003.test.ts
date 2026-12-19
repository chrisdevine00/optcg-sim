/** OP07-003 Outlook III. */
import { describe, expect, it } from 'vitest';
import {
  activateAb,
  at,
  canActivate,
  choices,
  expectDecision,
  mk,
  none,
  pick,
  trash,
  V,
} from './helpers-op07g2.ts';

const ID = 'OP07-003';
const start = () => mk({ characters: [ID, V.c1] }, { characters: [V.c3, V.c4, V.c5] });
const use = (g: ReturnType<typeof start>) =>
  activateAb(g, at(g, 'p1', 'characters', ID), 'activate');

describe('OP07-003 Outlook III', () => {
  it('[Activate: Main]: trashes itself, gives up to 2 opposing Characters -2000 power', () => {
    const g = start();
    use(g);
    expect(trash(g, 'p1')).toEqual([ID]);
    expectDecision(g, 'choose', 'p1');
    // Opposing Characters only: neither the opposing Leader nor your own.
    expect(choices(g)).toHaveLength(3);
    pick(g, [at(g, 'p2', 'characters', V.c3), at(g, 'p2', 'characters', V.c5)]);
    expect(g.power(at(g, 'p2', 'characters', V.c3))).toBe(3000);
    expect(g.power(at(g, 'p2', 'characters', V.c5))).toBe(5000);
    expect(g.power(at(g, 'p2', 'characters', V.c4))).toBe(6000);
  });

  it('"up to 2": one target, or none (the Character is still trashed)', () => {
    const one = start();
    use(one);
    pick(one, [at(one, 'p2', 'characters', V.c4)]);
    expect(one.power(at(one, 'p2', 'characters', V.c4))).toBe(4000);
    expect(one.power(at(one, 'p2', 'characters', V.c3))).toBe(5000);
    const zero = start();
    use(zero);
    none(zero);
    expect(trash(zero, 'p1')).toEqual([ID]);
    expect(zero.power(at(zero, 'p2', 'characters', V.c3))).toBe(5000);
  });

  it('the lowering lasts this turn only', () => {
    const g = start();
    use(g);
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(g.power(at(g, 'p2', 'characters', V.c3))).toBe(3000);
    g.act({ type: 'endTurn' });
    expect(g.power(at(g, 'p2', 'characters', V.c3))).toBe(5000);
  });

  it('with no opposing Character the ability is still usable and only trashes itself', () => {
    const g = mk({ characters: [ID] });
    expect(canActivate(g, at(g, 'p1', 'characters', ID), 'activate')).toBe(true);
    use(g);
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
