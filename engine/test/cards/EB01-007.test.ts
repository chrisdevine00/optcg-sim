/** EB01-007 Yamato. */
import { describe, expect, it } from 'vitest';
import { don, pick, V } from './helpers.ts';
import { activate, mk, offeredAb, offeredPicks } from './helpers-eb01g1.ts';

const ID = 'EB01-007';
const A = 'give-don';

describe('EB01-007 Yamato', () => {
  const start = () => mk({ characters: [ID, V.c1], costArea: { active: 3, rested: 2 } }, {});

  it('[Activate: Main] [Once Per Turn]: gives 1 rested DON!! to your Leader or a Character', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), A);
    expect(offeredPicks(g).sort()).toEqual(
      [g.leader('p1'), g.find('p1', 'characters', ID), g.find('p1', 'characters', V.c1)].sort(),
    );
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
  });

  it('can give to the Leader', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), A);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('once per turn: not offered a second time', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), A);
    pick(g, [g.leader('p1')]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), A)).toBe(false);
  });

  it('only rested DON!! can be given: with none rested nothing is given', () => {
    const g = mk({ characters: [ID], costArea: { active: 5, rested: 0 } }, {});
    activate(g, g.find('p1', 'characters', ID), A);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 0 });
  });
});
