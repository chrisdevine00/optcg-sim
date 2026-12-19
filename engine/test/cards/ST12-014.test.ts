/** ST12-014 Duval. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, play, V } from './helpers.ts';
import { drain, mk, p2Attacks, zoneIds } from './helpers-st1214g2.ts';

const ID = 'ST12-014';

describe('ST12-014 Duval', () => {
  it('[On Play]: looks at 3 cards and places them at the top or bottom in any order', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    drain(g);
    expect(dec(g)?.kind).toBe('main');
    expect([...zoneIds(g, 'p1', 'deck')].sort()).toEqual([V.c1, V.c2, V.c3, V.c4].sort());
    expect(zoneIds(g, 'p1', 'hand')).toEqual([]);
  });

  it('with a deck of 2 cards it looks at what is there and nothing is lost', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2] });
    play(g, ID);
    drain(g);
    expect([...zoneIds(g, 'p1', 'deck')].sort()).toEqual([V.c1, V.c2].sort());
  });

  it('[Blocker]: can block an attack on the Leader', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] });
    expectDecision(g, 'block', 'p1');
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === g.find('p1', 'characters', ID)),
    ).toBe(true);
  });
});
