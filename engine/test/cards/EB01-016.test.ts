/** EB01-016 Bingoh. */
import { describe, expect, it } from 'vitest';
import { none, pick, V } from './helpers.ts';
import { activate, mk, offeredAb, offeredPicks, rested } from './helpers-eb01g1.ts';

const ID = 'EB01-016';
const A = 'ko';

describe('EB01-016 Bingoh', () => {
  it('[Activate: Main]: rests itself, K.O.s a rested opponent Character with cost 1 or less', () => {
    const g = mk({ characters: [ID] }, { characters: [rested(V.c1), V.c1, rested(V.c2)] });
    activate(g, g.find('p1', 'characters', ID), A);
    expect(offeredPicks(g)).toEqual([g.find('p2', 'characters', V.c1, 0)]);
    pick(g, [g.find('p2', 'characters', V.c1, 0)]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c1]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('boundary: a rested cost 2 Character and an active cost 1 Character are not targets', () => {
    const g = mk({ characters: [ID] }, { characters: [rested(V.c2), V.c1] });
    activate(g, g.find('p1', 'characters', ID), A);
    expect(offeredPicks(g)).toEqual([]);
  });

  it('"up to 1": may be left empty (the Character is still rested)', () => {
    const g = mk({ characters: [ID] }, { characters: [rested(V.c1)] });
    activate(g, g.find('p1', 'characters', ID), A);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('must not be offered while Bingoh is rested (the cost cannot be paid)', () => {
    const g = mk({ characters: [rested(ID)] }, { characters: [rested(V.c1)] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), A)).toBe(false);
  });
});
