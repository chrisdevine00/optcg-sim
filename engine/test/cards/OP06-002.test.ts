/** OP06-002 Inazuma. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { boost, mk } from './helpers-a09g1.ts';

const ID = 'OP06-002';
const has = (g: ReturnType<typeof mk>, id: string) => g.card(id).keywords.includes('Banish');

describe('OP06-002 Inazuma', () => {
  it('with 7000 power or more it gains [Banish] (2 DON!! given)', () => {
    const g = mk({ characters: [{ card: ID, don: 2 }], costArea: { active: 5, rested: 0 } });
    const id = g.find('p1', 'characters', ID);
    expect(g.power(id)).toBe(7000);
    expect(has(g, id)).toBe(true);
  });

  it('boundary: 6000 power has no [Banish]', () => {
    const g = mk({ characters: [{ card: ID, don: 1 }], costArea: { active: 5, rested: 0 } });
    expect(has(g, g.find('p1', 'characters', ID))).toBe(false);
  });

  it('without DON!! it has no [Banish]', () => {
    const g = mk({ characters: [ID] });
    expect(has(g, g.find('p1', 'characters', ID))).toBe(false);
  });

  it('a timed boost to 7000 gives it, and it is lost when the power drops back (QA-OP06 Q1)', () => {
    const g = mk({ characters: [ID] });
    const id = g.find('p1', 'characters', ID);
    boost(g, id, 2000);
    expect(has(g, id)).toBe(true);
    boost(g, id, -1000);
    expect(has(g, id)).toBe(false);
  });

  it('an opponent card cannot gain it from the same condition (only this Character)', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c7] });
    expect(has(g, g.find('p2', 'characters', V.c7))).toBe(false);
  });
});
