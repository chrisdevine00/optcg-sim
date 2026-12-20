/** P-003 Eustass"Captain"Kid. */
import { describe, expect, it } from 'vitest';
import { attack, declineTriggers, mk, V } from './helpers-st0109g6.ts';
import { endCounter, expectDecision, passBlock } from './helpers.ts';

const ID = 'P-003';
const start = (don: number, life: string[] = [V.c3, V.c3, V.c3]) =>
  mk({ characters: [{ card: ID, don }], costArea: { active: 5, rested: 0 } }, { life });
const kid = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('P-003 Eustass"Captain"Kid', () => {
  it('[DON!! x2]: with 2 DON!! given, has [Double Attack]', () => {
    const g = start(2);
    expect(g.card(kid(g)).keywords).toContain('Double Attack');
  });

  it('"x2" means 2 or more: 3 DON!! still has it', () => {
    const g = start(3);
    expect(g.card(kid(g)).keywords).toContain('Double Attack');
  });

  it('with 1 or 0 DON!! given it has no [Double Attack]', () => {
    for (const n of [0, 1]) {
      const g = start(n);
      expect(g.card(kid(g)).keywords).not.toContain('Double Attack');
    }
  });

  it('a Leader hit by it with [Double Attack] takes 2 damage', () => {
    const g = start(2);
    attack(g, kid(g));
    passBlock(g);
    endCounter(g);
    declineTriggers(g);
    expect(g.life('p2')).toBe(1);
    expectDecision(g, 'main', 'p1');
  });

  it('without the DON!! a hit deals only 1 damage', () => {
    const g = start(1);
    attack(g, kid(g));
    passBlock(g);
    endCounter(g);
    declineTriggers(g);
    expect(g.life('p2')).toBe(2);
  });
});
