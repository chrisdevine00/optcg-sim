/** ST14-003 Sanji. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, play } from './helpers.ts';
import { C8, canPick, mk, SHC, V, zoneIds } from './helpers-st1214g2.ts';

const ID = 'ST14-003';

describe('ST14-003 Sanji', () => {
  it('[On Play]: with a Character with a cost of 6 or more, K.O. up to 1 opponent Character with a cost of 5 or less', () => {
    const g = mk({ hand: [ID], characters: [SHC.c6] }, { characters: [V.c5, V.c6] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(zoneIds(g, 'p2', 'trash')).toEqual([V.c5]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = mk({ hand: [ID], characters: [C8] }, { characters: [V.c5] });
    play(g, ID);
    g.act({ type: 'done' });
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c5]);
  });

  it('does not fire with only Sanji (cost 5) and a smaller Character', () => {
    const g = mk({ hand: [ID], characters: [V.c3] }, { characters: [V.c5] });
    play(g, ID);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c5]);
  });

  it('QA-ST14 Q4, Q5: Sanji counts himself: with ST14-001 and a DON!! card given he is a 6-cost Character and his own [On Play] works', () => {
    const g = mk({ leader: { card: 'ST14-001', don: 1 }, hand: [ID] }, { characters: [V.c5] });
    play(g, ID);
    expect(g.card(g.find('p1', 'characters', ID)).cost).toBe(6);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(zoneIds(g, 'p2', 'trash')).toEqual([V.c5]);
  });
});
