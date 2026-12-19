/** ST14-009 Franky. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { C8, koByEffect, mk, setCostMod, SHC, zoneIds } from './helpers-st1214g2.ts';

const ID = 'ST14-009';
const opp = (don: number, mine: string[]) =>
  mk({ characters: [{ card: ID, don }, ...mine] }, {}, { turn: 4, activePlayer: 'p2' });

describe('ST14-009 Franky', () => {
  it("[DON!! x1][Opponent's Turn]: with a Character with a cost of 6 or more, cannot be K.O.'d by the opponent's effects and gains +2000 power", () => {
    const g = opp(1, [SHC.c6]);
    const f = g.find('p1', 'characters', ID);
    expect(g.power(f)).toBe(8000);
    koByEffect(g, 'p1', ID);
    expect(zoneIds(g, 'p1', 'characters')).toContain(ID);
  });

  it('without a Character with a cost of 6 or more there is no protection and no power', () => {
    const g = opp(1, [V.c3]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
    koByEffect(g, 'p1', ID);
    expect(zoneIds(g, 'p1', 'characters')).not.toContain(ID);
  });

  it('without a DON!! card given there is no protection and no power', () => {
    const g = opp(0, [C8]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
    koByEffect(g, 'p1', ID);
    expect(zoneIds(g, 'p1', 'characters')).not.toContain(ID);
  });

  it('on your own turn the effect is off: no +2000 and no protection', () => {
    const g = mk({ characters: [{ card: ID, don: 1 }, C8] });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(7000); // 6000 + 1000 (DON!!)
    koByEffect(g, 'p1', ID);
    expect(zoneIds(g, 'p1', 'characters')).not.toContain(ID);
  });

  it('QA-ST14 Q7: Franky counts himself when his own cost is 6 or more', () => {
    const g = opp(1, []);
    const f = g.find('p1', 'characters', ID);
    expect(g.power(f)).toBe(6000);
    setCostMod(g, f, 1, 'p1', 4);
    expect(g.card(f).cost).toBe(6);
    expect(g.power(f)).toBe(8000);
    koByEffect(g, 'p1', ID);
    expect(zoneIds(g, 'p1', 'characters')).toContain(ID);
  });
});
