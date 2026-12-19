/** OP04-005 Kung Fu Jugon. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { canBlockWith, mk, p2Attacks } from './helpers-a09g1.ts';

const ID = 'OP04-005';
const blocker = (g: ReturnType<typeof mk>, nth = 0) =>
  g.card(g.find('p1', 'characters', ID, nth)).keywords.includes('Blocker' as never);

describe('OP04-005 Kung Fu Jugon', () => {
  it('alone it has no [Blocker]', () => {
    const g = mk({ characters: [ID, V.c3] });
    expect(blocker(g)).toBe(false);
  });

  it('with another [Kung Fu Jugon] on your field it gains [Blocker] (and so does the other one)', () => {
    const g = mk({ characters: [ID, ID] });
    expect(blocker(g, 0)).toBe(true);
    expect(blocker(g, 1)).toBe(true);
  });

  it('a Character with another name does not count', () => {
    const g = mk({ characters: [ID, 'OP04-004'] });
    expect(blocker(g)).toBe(false);
  });

  it("the opponent's [Kung Fu Jugon] does not count", () => {
    const g = mk({ characters: [ID] }, { characters: [ID] });
    expect(blocker(g)).toBe(false);
  });

  it('the gained [Blocker] can block an attack', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID, ID] }, V.c4, [V.c4]);
    expect(canBlockWith(g, g.find('p1', 'characters', ID, 0))).toBe(true);
    const h = p2Attacks({ leader: 'ST01-001', characters: [ID] }, V.c4, [V.c4]);
    expect(canBlockWith(h, h.find('p1', 'characters', ID))).toBe(false);
  });
});
