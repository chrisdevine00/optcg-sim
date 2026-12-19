/** OP01-096 King. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, none, payDon, pick, play } from './helpers.ts';
import { canPick, mk, V } from './helpers-op01g4.ts';

const ID = 'OP01-096';
const start = (p2chars: string[] = [V.c1, V.c2, V.c3, V.c4]) => {
  const g = mk({ hand: [ID], costArea: { active: 10, rested: 0 } }, { characters: p2chars });
  play(g, ID);
  accept(g);
  payDon(g);
  return g;
};
const left = (g: ReturnType<typeof mk>) => g.zone('p2', 'characters').map((c) => c.card);

describe('OP01-096 King', () => {
  it('[On Play] DON!! -2: K.O.s up to 1 opposing Character with a cost of 3 or less and up to 1 other with a cost of 2 or less', () => {
    const g = start();
    expect(don(g, 'p1').deck).toBe(2);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true); // cost 3: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true); // cost 2: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(left(g)).toEqual([V.c1, V.c4]);
  });

  it('the second target must be a different Character: with a cost-3 Character alone and one cost-2 one, a cost-3 one is not offered second', () => {
    const g = start([V.c3, V.c3, V.c2]);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    // First pick took the cost-2 Character; second: only cost 2 or less, the cost-3 ones do not qualify.
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    expect(left(g)).toEqual([V.c3, V.c3]);
  });

  it('QA-OP01 Q81: one target is enough (only one Character qualifies)', () => {
    const g = start([V.c3, V.c5]);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(left(g)).toEqual([V.c5]);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1" each: may K.O. only one, or none', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', V.c3)]);
    none(g);
    expect(left(g)).toEqual([V.c1, V.c2, V.c4]);
    const h = start();
    none(h);
    none(h);
    expect(left(h)).toEqual([V.c1, V.c2, V.c3, V.c4]);
  });

  it('the DON!! -2 may be declined: nothing is returned and nothing is K.O.\'d', () => {
    const g = mk({ hand: [ID], costArea: { active: 10, rested: 0 } }, { characters: [V.c1] });
    play(g, ID);
    decline(g);
    expect(don(g, 'p1').deck).toBe(0);
    expect(left(g)).toEqual([V.c1]);
  });
});
