/** OP06-082 Inuppe. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, play } from './helpers.ts';
import { mk, TBP_LEADER, V } from './helpers-op06g3.ts';
import { koBy } from './helpers-w3s.ts';

const ID = 'OP06-082';
const start = (leader: string, p1: object = {}) =>
  mk({ leader, hand: [ID, V.c1, V.c2], ...p1 }, {});

describe('OP06-082 Inuppe', () => {
  it('[On Play] with a {Thriller Bark Pirates} Leader: draws 2 and trashes 2 cards from the hand', () => {
    const g = start(TBP_LEADER);
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(4);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
    expect(
      g
        .zone('p1', 'trash')
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c1, V.c2].sort());
  });

  it('the 2 trashed may be cards just drawn', () => {
    const g = start(TBP_LEADER, { hand: [ID] });
    play(g, ID);
    const drawn = g.zone('p1', 'hand').map((c) => c.instance);
    pick(g, drawn);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('with another Leader nothing happens', () => {
    const g = start('ST04-001');
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p1', 'hand')).toHaveLength(2);
  });

  it('[On K.O.] with a {Thriller Bark Pirates} Leader: draws 2 and trashes 2 cards', () => {
    const g = start(TBP_LEADER, { characters: [ID], hand: [V.c1, V.c2] });
    koBy(g, 'p1', ID, 'p2');
    expectDecision(g, 'choose', 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(4);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
  });

  it('[On K.O.] with another Leader nothing happens', () => {
    const g = start('ST04-001', { characters: [ID], hand: [V.c1] });
    koBy(g, 'p1', ID, 'p2');
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });
});
