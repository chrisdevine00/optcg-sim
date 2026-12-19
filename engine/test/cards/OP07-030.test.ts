/** OP07-030 Pappag. */
import { describe, expect, it } from 'vitest';
import { at, CAMIE, mk, p2Attacks, V, mkx, oppTurn } from './helpers-op07g2.ts';
import { koBy } from './helpers-op07g2.ts';

const ID = 'OP07-030';

describe('OP07-030 Pappag', () => {
  it('with a [Camie] Character it gains [Blocker]', () => {
    const g = mk({ characters: [ID, CAMIE] });
    expect(g.card(at(g, 'p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('without a [Camie] Character it has no [Blocker]', () => {
    const g = mk({ characters: [ID, V.c1], hand: [CAMIE] });
    expect(g.card(at(g, 'p1', 'characters', ID)).keywords).not.toContain('Blocker');
  });

  it('loses [Blocker] when [Camie] leaves the field', () => {
    const g = mkx({ characters: [ID, CAMIE] }, {}, oppTurn);
    koBy(g, 'p1', CAMIE, 'p2');
    expect(g.card(at(g, 'p1', 'characters', ID)).keywords).not.toContain('Blocker');
  });

  it('can block an attack while [Camie] is on the field', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID, CAMIE] });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', ID)),
    ).toBe(true);
  });

  it("a [Camie] on the opponent's field does not count", () => {
    const g = mk({ characters: [ID] }, { characters: [CAMIE] });
    expect(g.card(at(g, 'p1', 'characters', ID)).keywords).not.toContain('Blocker');
  });
});
