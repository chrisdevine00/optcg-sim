/** ST14-007 Nico Robin. */
import { describe, expect, it } from 'vitest';
import { dec, pick, play, V } from './helpers.ts';
import { attack, C8, mk, setCostMod } from './helpers-st1214g2.ts';

const ID = 'ST14-007';

describe('ST14-007 Nico Robin', () => {
  it('[On Play]: with a Character with a cost of 8 or more, an opponent Character gets -5 cost this turn', () => {
    const g = mk({ hand: [ID], characters: [C8] }, { characters: [V.c6] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(1);
  });

  it('[On Play]: without one nothing happens', () => {
    const g = mk({ hand: [ID], characters: [V.c7] }, { characters: [V.c6] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(6);
  });

  it('[When Attacking]: the same effect; QA-ST14 Q6: Robin counts herself when her own cost is 8 or more', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c6] });
    const r = g.find('p1', 'characters', ID);
    setCostMod(g, r, 2, 'p1');
    expect(g.card(r).cost).toBe(8);
    attack(g, r);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(1);
  });

  it('[When Attacking]: with Robin at her printed cost 6 and no other big Character nothing happens', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c6] });
    attack(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
  });

  it('"up to 1": may give the cost to nothing; the cost cannot go below 0', () => {
    const g = mk({ hand: [ID], characters: [C8] }, { characters: [V.c3] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(0);
    const h = mk({ hand: [ID], characters: [C8] }, { characters: [V.c6] });
    play(h, ID);
    h.act({ type: 'done' });
    expect(h.card(h.find('p2', 'characters', V.c6)).cost).toBe(6);
  });
});
