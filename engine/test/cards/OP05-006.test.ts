/** OP05-006 Koala. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play, V } from './helpers.ts';
import { canPick, mk, RED_LEADER } from './helpers-a09g1.ts';

const ID = 'OP05-006';
const RA_LEADER = 'OP05-002';
const start = (leader: string) => {
  const g = mk({ leader, hand: [ID] }, { characters: [V.c3, V.c1] });
  play(g, ID);
  return g;
};

describe('OP05-006 Koala', () => {
  it('[On Play]: with a {Revolutionary Army} Leader, gives up to 1 opposing Character -3000 power', () => {
    const g = start(RA_LEADER);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(2000);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(3000);
  });

  it('Characters only: the opposing Leader is not a target', () => {
    const g = start(RA_LEADER);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('with a Leader that is not {Revolutionary Army}: nothing happens', () => {
    const g = start(RED_LEADER);
    expect(dec(g)?.kind).toBe('main');
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('"up to 1": may choose nothing', () => {
    const g = start(RA_LEADER);
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('the -3000 may take a Character to 0 or below (current power, not floored)', () => {
    const g = start(RA_LEADER);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBeLessThanOrEqual(0);
  });
});
