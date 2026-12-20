/** ST06-006 Tashigi. */
import { describe, expect, it } from 'vitest';
import { activate, mk, offeredAb, V } from './helpers-st0109g4.ts';
import { none, pick } from './helpers.ts';

const ID = 'ST06-006';
const start = (p1 = {}) => mk({ characters: [ID], ...p1 }, { characters: [V.c6, V.c4] });
const tashigi = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);
const cost = (g: ReturnType<typeof start>, card: string) =>
  g.card(g.find('p2', 'characters', card)).cost;

describe('ST06-006 Tashigi', () => {
  it('[Activate: Main] rest this Character: up to 1 opposing Character gets -2 cost this turn', () => {
    const g = start();
    activate(g, tashigi(g), 'activate');
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(cost(g, V.c6)).toBe(4);
    expect(cost(g, V.c4)).toBe(4);
    expect(g.card(tashigi(g)).rested).toBe(true);
  });

  it('not offered while Tashigi is rested', () => {
    const g = start({ characters: [{ card: ID, rested: true }] });
    expect(offeredAb(g, tashigi(g), 'activate')).toBe(false);
  });

  it('"up to 1": Tashigi is rested even if nobody is chosen', () => {
    const g = start();
    activate(g, tashigi(g), 'activate');
    none(g);
    expect(cost(g, V.c6)).toBe(6);
    expect(g.card(tashigi(g)).rested).toBe(true);
  });

  it('the reduction ends with the turn', () => {
    const g = start();
    activate(g, tashigi(g), 'activate');
    pick(g, [g.find('p2', 'characters', V.c6)]);
    g.act({ type: 'endTurn' });
    expect(cost(g, V.c6)).toBe(6);
  });

  it('only opposing Characters are targets (not your own, not a Leader)', () => {
    const g = start({ characters: [ID, V.c3] });
    activate(g, tashigi(g), 'activate');
    const ids = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(ids).not.toContain(g.find('p1', 'characters', V.c3));
    expect(ids).not.toContain(g.leader('p2'));
    expect(ids).toContain(g.find('p2', 'characters', V.c6));
  });
});
