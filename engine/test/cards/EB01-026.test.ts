/** EB01-026 Prince Bellett. */
import { describe, expect, it } from 'vitest';
import { dec, hand, none, pick, times, V } from './helpers.ts';
import { attackLeader, ids, mk, offeredPicks } from './helpers-eb01g1.ts';

const ID = 'EB01-026';

describe('EB01-026 Prince Bellett', () => {
  const start = (handSize: number, don = 1, oppChars: string[] = [V.c3, V.c4]) => {
    const g = mk(
      {
        characters: [{ card: ID, don }, V.c1],
        hand: times(handSize, V.c2),
        costArea: { active: 3, rested: 0 },
      },
      { characters: oppChars },
    );
    attackLeader(g, g.find('p1', 'characters', ID));
    return g;
  };

  it('[DON!! x1][When Attacking]: with 1 or less cards in hand, returns a Character of cost 3 or less to its owner hand', () => {
    const g = start(1);
    expect(offeredPicks(g).sort()).toEqual(
      [
        g.find('p2', 'characters', V.c3),
        g.find('p1', 'characters', ID),
        g.find('p1', 'characters', V.c1),
      ].sort(),
    );
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(hand(g, 'p2')).toEqual([V.c3]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c4]);
  });

  it('can return one of my own Characters (it goes to my hand)', () => {
    const g = start(0);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('boundary: a cost 4 Character is not offered', () => {
    const g = start(1);
    expect(offeredPicks(g)).not.toContain(g.find('p2', 'characters', V.c4));
  });

  it('"up to 1": may return nothing', () => {
    const g = start(1);
    none(g);
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('must not fire with 2 cards in hand, or without a DON!! given', () => {
    const g = start(2);
    expect(dec(g)?.kind).toBe('block');
    const h = start(1, 0);
    expect(dec(h)?.kind).toBe('block');
  });
});
