/** OP05-008 Chaka. */
import { describe, expect, it } from 'vitest';
import { don, option, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP05-008';
const start = (chakaDon = 1, rested = 3) =>
  mk({
    characters: [{ card: ID, don: chakaDon }, V.c1],
    costArea: { active: 1, rested },
  });

describe('OP05-008 Chaka', () => {
  it('[DON!! x1] [Activate: Main] [Once Per Turn]: gives up to 2 rested DON!! to the Leader', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    option(g, '2');
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(2);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 1, given: 3 });
  });

  it('Q10: both DON!! go to ONE card (here a Character), not one each to the Leader and a Character', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    option(g, '2');
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(2);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it('"up to 2": 1 gives 1 DON!!, 0 gives nothing (and the use is spent)', () => {
    const g = start();
    const chaka = g.find('p1', 'characters', ID);
    activate(g, chaka, 'activate');
    option(g, '1');
    pick(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ rested: 2, given: 2 });
    expect(offeredAb(g, chaka, 'activate')).toBe(false);
    const h = start();
    activate(h, h.find('p1', 'characters', ID), 'activate');
    option(h, '0');
    expect(don(h, 'p1')).toMatchObject({ rested: 3, given: 1 });
  });

  it('needs the [DON!! x1]: with no DON!! given to Chaka the ability is not offered', () => {
    const g = start(0);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('only rested DON!! are given: with none rested nothing happens', () => {
    const g = start(1, 0);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 0, given: 1 });
  });
});
