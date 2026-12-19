/** ST14-012 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { C10, C8, mk, setCostMod } from './helpers-st1214g2.ts';

const ID = 'ST14-012';

describe('ST14-012 Monkey.D.Luffy', () => {
  it('with a Character with a cost of 10 or more, gains [Rush]', () => {
    const g = mk({ characters: [ID, C10] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Rush');
  });

  it('with only a cost-8 Character (itself included) there is no [Rush]', () => {
    const g = mk({ characters: [ID, C8] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Rush');
    const h = mk({ characters: [ID, V.c7] });
    expect(h.card(h.find('p1', 'characters', ID)).keywords).not.toContain('Rush');
  });

  it('QA-ST14 Q8: Luffy counts himself when his own cost is 10 or more', () => {
    const g = mk({ characters: [ID] });
    const l = g.find('p1', 'characters', ID);
    expect(g.card(l).keywords).not.toContain('Rush');
    setCostMod(g, l, 2, 'p1');
    expect(g.card(l).cost).toBe(10);
    expect(g.card(l).keywords).toContain('Rush');
  });

  it('a Character played this turn can attack with the granted [Rush]', () => {
    const g = mk({ characters: [{ card: ID, playedThisTurn: true }, C10] });
    const l = g.find('p1', 'characters', ID);
    expect(g.isLegal({ type: 'attack', attacker: l, target: g.leader('p2'), player: 'p1' })).toBe(
      true,
    );
    const h = mk({ characters: [{ card: ID, playedThisTurn: true }, C8] });
    const l2 = h.find('p1', 'characters', ID);
    expect(h.isLegal({ type: 'attack', attacker: l2, target: h.leader('p2'), player: 'p1' })).toBe(
      false,
    );
  });
});
