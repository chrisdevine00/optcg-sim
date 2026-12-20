/** ST03-007 Sentomaru. */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canPick,
  don,
  mk,
  none,
  offeredAb,
  payDon,
  pick,
  V,
  withDon,
  zoneIds,
} from './helpers-st0109g2.ts';

const ID = 'ST03-007';
const A = 'activate';
const PAC = 'ST03-012'; // [Pacifista], cost 4
const start = (chars: unknown[], deck: string[]) =>
  mk({ characters: chars as never, deck, costArea: { active: 5, rested: 0 } });

describe('ST03-007 Sentomaru', () => {
  it('[DON!! x1][Activate: Main][Once Per Turn] rest 2 DON!!: plays a [Pacifista] with a cost of 4 or less from the deck, then shuffles', () => {
    const g = start([withDon(ID, 1)], [V.c1, PAC, V.c2]);
    activate(g, g.find('p1', 'characters', ID), A);
    payDon(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2 }); // 2 rested for the cost
    pick(g, [g.find('p1', 'deck', PAC)]);
    expect(zoneIds(g, 'p1', 'characters')).toContain(PAC);
    expect(zoneIds(g, 'p1', 'deck').sort()).toEqual([V.c1, V.c2].sort());
    expect(offeredAb(g, g.find('p1', 'characters', ID), A)).toBe(false); // Once Per Turn
  });

  it('Q45: with no [Pacifista] in the deck the cost is paid and the deck is still shuffled', () => {
    const g = start([withDon(ID, 1)], [V.c1, V.c2, V.c3]);
    activate(g, g.find('p1', 'characters', ID), A);
    payDon(g);
    none(g); // the "up to 1" is asked even with no [Pacifista]
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.eventsOfType('Shuffled').length).toBeGreaterThan(0);
  });

  it('only a [Pacifista] qualifies: not another card of cost 4 or less', () => {
    const g = start([withDon(ID, 1)], [V.c3, PAC]);
    activate(g, g.find('p1', 'characters', ID), A);
    payDon(g);
    expect(canPick(g, g.find('p1', 'deck', V.c3))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', PAC))).toBe(true);
  });

  it('is not offered without a DON!! given to Sentomaru', () => {
    const g = start([ID], [PAC]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), A)).toBe(false);
  });

  it('is not offered with fewer than 2 active DON!!', () => {
    const g = mk({
      characters: [withDon(ID, 1)] as never,
      deck: [PAC],
      costArea: { active: 1, rested: 0 },
    });
    expect(offeredAb(g, g.find('p1', 'characters', ID), A)).toBe(false);
  });
});
