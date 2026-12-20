/** ST03-001 Crocodile (Leader). */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canPick,
  don,
  hand,
  mk,
  none,
  offeredAb,
  payDon,
  pick,
  V,
} from './helpers-st0109g2.ts';

const ID = 'ST03-001';
const A = 'activate';

const start = (
  p1chars: string[] = [],
  p2chars: string[] = [V.c5, V.c6],
  costArea = { active: 10, rested: 0 },
) => mk({ leader: ID, characters: p1chars, costArea }, { characters: p2chars });

describe('ST03-001 Crocodile', () => {
  it("[Activate: Main] DON!! -4: returns up to 1 Character with a cost of 5 or less to the owner's hand", () => {
    const g = start();
    activate(g, g.leader('p1'), A);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(hand(g, 'p2')).toEqual([V.c5]);
    expect(don(g, 'p1')).toMatchObject({ deck: 4, active: 6 });
  });

  it('Q40: may return your own Character', () => {
    const g = start([V.c3]);
    activate(g, g.leader('p1'), A);
    payDon(g);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('"up to 1": may return nothing, the DON!! are still returned and Once Per Turn is spent', () => {
    const g = start();
    activate(g, g.leader('p1'), A);
    payDon(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(don(g, 'p1').deck).toBe(4);
    expect(offeredAb(g, g.leader('p1'), A)).toBe(false);
  });

  it('is not offered with fewer than 4 DON!! on the field', () => {
    const g = start([], [V.c5], { active: 3, rested: 0 });
    expect(offeredAb(g, g.leader('p1'), A)).toBe(false);
  });

  it('is offered with exactly 4 DON!!, and is Once Per Turn', () => {
    const g = start([], [V.c5], { active: 4, rested: 0 });
    expect(offeredAb(g, g.leader('p1'), A)).toBe(true);
  });
});
