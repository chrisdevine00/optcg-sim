/** ST01-007 Nami. */
import { describe, expect, it } from 'vitest';
import { don, pick, V } from './helpers.ts';
import { activate, mk, offeredAb } from './helpers-eb01g1.ts';

const ID = 'ST01-007';
const A = 'give-don';

describe('ST01-007 Nami', () => {
  const start = () => mk({ characters: [ID, V.c1], costArea: { active: 3, rested: 2 } }, {});

  it('[Activate: Main] [Once Per Turn]: gives 1 rested DON!! to a Character', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), A);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
  });

  it('Q6: Nami may give the DON!! to herself', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), A);
    pick(g, [g.find('p1', 'characters', ID)]);
    expect(g.card(g.find('p1', 'characters', ID)).don).toBe(1);
  });

  it('can give to the Leader, once per turn', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), A);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(offeredAb(g, g.find('p1', 'characters', ID), A)).toBe(false);
  });

  it('only rested DON!! can be given: with none rested nothing is given', () => {
    const g = mk({ characters: [ID], costArea: { active: 5, rested: 0 } }, {});
    activate(g, g.find('p1', 'characters', ID), A);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 0 });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
