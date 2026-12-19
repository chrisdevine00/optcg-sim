/** ST14-002 Usopp. */
import { describe, expect, it } from 'vitest';
import { dec, pick, V } from './helpers.ts';
import { attack, C8, canPick, mk, setCostMod, zoneIds } from './helpers-st1214g2.ts';

const ID = 'ST14-002';
const start = (don: number, mine: string[]) =>
  mk({ characters: [{ card: ID, don }, ...mine] }, { characters: [V.c4, V.c5] });

describe('ST14-002 Usopp', () => {
  it('[DON!! x1][When Attacking]: with a Character with a cost of 8 or more, K.O. up to 1 opponent Character with a cost of 4 or less', () => {
    const g = start(1, [C8]);
    attack(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(zoneIds(g, 'p2', 'trash')).toEqual([V.c4]);
  });

  it('without a cost-8 Character nothing happens', () => {
    const g = start(1, [V.c7]);
    attack(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(zoneIds(g, 'p2', 'trash')).toEqual([]);
  });

  it('QA-ST14 Q3: Usopp counts himself when his own cost is 8 or more', () => {
    const g = start(1, []);
    const u = g.find('p1', 'characters', ID);
    setCostMod(g, u, 5, 'p1');
    expect(g.card(u).cost).toBe(8);
    attack(g, u);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('does not fire without a DON!! card given', () => {
    const g = start(0, [C8]);
    attack(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = start(1, [C8]);
    attack(g, g.find('p1', 'characters', ID));
    g.act({ type: 'done' });
    expect(zoneIds(g, 'p2', 'trash')).toEqual([]);
  });
});
