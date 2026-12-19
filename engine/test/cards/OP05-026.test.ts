/** OP05-026 Sarquiss. */
import { describe, expect, it } from 'vitest';
import { dec, V } from './helpers.ts';
import { attackLeader, mk } from './helpers-a09g1.ts';

const ID = 'OP05-026';
const start = (don: number, others: unknown[]) =>
  mk({
    characters: [{ card: ID, don }, ...others] as string[],
    costArea: { active: 2, rested: 0 },
  });

describe('OP05-026 Sarquiss', () => {
  it('[DON!! x1] [When Attacking] [Once Per Turn]: you may rest 1 of your Characters with a cost of 3 or more: set this Character as active', () => {
    const g = start(1, [V.c3]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    const d = dec(g)!;
    expect(d.kind).toBe('optional');
    g.act({ type: 'optional', accept: true });
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', V.c3)).rested).toBe(true);
  });

  it('may be declined: Sarquiss stays rested and the Character is not rested', () => {
    const g = start(1, [V.c3]);
    attackLeader(g, g.find('p1', 'characters', ID));
    g.act({ type: 'optional', accept: false });
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', V.c3)).rested).toBe(false);
  });

  it('boundary: a Character with a cost of 2 cannot pay the cost: no offer', () => {
    const g = start(1, [V.c2]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('a rested Character cannot pay the cost', () => {
    const g = start(1, [{ card: V.c3, rested: true }]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
  });

  it('without a DON!! card given there is no offer', () => {
    const g = start(0, [V.c3]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
  });
});
