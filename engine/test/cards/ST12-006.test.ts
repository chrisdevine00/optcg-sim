/** ST12-006 Yosaku & Johnny. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, V } from './helpers.ts';
import { attack, canPick, mk, mode, zoneIds } from './helpers-st1214g2.ts';

const ID = 'ST12-006';
const start = (don = 1) =>
  mk(
    { characters: [{ card: ID, don }] },
    { characters: [V.c2, { card: V.c2, rested: true }, V.c3, { card: V.c3, rested: true }] },
  );

describe('ST12-006 Yosaku & Johnny', () => {
  it('[DON!! x1][When Attacking] mode 1: rests up to 1 opponent Character with a cost of 2 or less', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    expectDecision(g, 'choose', 'p1');
    mode(g, 0);
    expect(canPick(g, g.find('p2', 'characters', V.c2, 0))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3, 0))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2, 0)]);
    expect(g.card(g.find('p2', 'characters', V.c2, 0)).rested).toBe(true);
  });

  it('mode 2: K.O. up to 1 opponent RESTED Character with a cost of 2 or less', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    mode(g, 1);
    expect(canPick(g, g.find('p2', 'characters', V.c2, 0))).toBe(false); // active
    expect(canPick(g, g.find('p2', 'characters', V.c2, 1))).toBe(true); // rested, cost 2
    expect(canPick(g, g.find('p2', 'characters', V.c3, 1))).toBe(false); // rested, cost 3
    pick(g, [g.find('p2', 'characters', V.c2, 1)]);
    expect(zoneIds(g, 'p2', 'trash')).toEqual([V.c2]);
  });

  it('"up to 1": a mode may be chosen and the target left empty', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    mode(g, 0);
    g.act({ type: 'done' });
    expect(g.card(g.find('p2', 'characters', V.c2, 0)).rested).toBe(false);
  });

  it('does not fire without a DON!! card given', () => {
    const g = start(0);
    attack(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
  });
});
