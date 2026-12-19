/** OP07-023 Caribou. */
import { describe, expect, it } from 'vitest';
import { at, mk, p2Attacks, mkx, oppTurn } from './helpers-op07g2.ts';

const ID = 'OP07-023';

describe('OP07-023 Caribou', () => {
  it('gains +1000 power with 6 or more rested DON!! cards', () => {
    const g = mk({ characters: [ID], costArea: { active: 4, rested: 6 } });
    expect(g.power(at(g, 'p1', 'characters', ID))).toBe(6000);
  });

  it('5 rested DON!! is not enough, and active DON!! do not count', () => {
    const g = mk({ characters: [ID], costArea: { active: 5, rested: 5 } });
    expect(g.power(at(g, 'p1', 'characters', ID))).toBe(5000);
  });

  it('given DON!! are not rested DON!! of the cost area', () => {
    const g = mk({ characters: [{ card: ID, don: 1 }], costArea: { active: 0, rested: 5 } });
    // 5 rested + 1 given: the given one is neither active nor rested; 1 DON!! x 1000 per given DON!! is not printed here.
    expect(g.power(at(g, 'p1', 'characters', ID))).toBe(5000 + 1000);
  });

  it('applies on either turn (not a [Your Turn] effect)', () => {
    const g = mkx({ characters: [ID], costArea: { active: 4, rested: 6 } }, {}, oppTurn);
    expect(g.power(at(g, 'p1', 'characters', ID))).toBe(6000);
  });

  it('[Blocker]: can block an attack on the Leader', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] });
    expect(g.card(at(g, 'p1', 'characters', ID)).keywords).toContain('Blocker');
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', ID)),
    ).toBe(true);
  });
});
