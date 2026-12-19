/** OP03-002 Adio. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { attackLeader, boost, canBlockWith, mk, PLAIN_BLUE } from './helpers-op03g1.ts';

const ID = 'OP03-002';
const BLK2 = 'OP04-077'; // [Blocker], 2000 power
const BLK7 = 'EB03-019'; // [Blocker], 7000 power
const start = (donGiven = 1, p2chars: string[] = [BLK2, BLK7, V.c1]) => {
  const g = mk(
    { characters: [{ card: ID, don: donGiven }], costArea: { active: 9, rested: 0 } },
    { leader: PLAIN_BLUE, characters: p2chars },
  );
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP03-002 Adio', () => {
  it('[DON!! x1][When Attacking]: a [Blocker] Character with 2000 or less power cannot block this battle', () => {
    const g = start();
    expect(canBlockWith(g, g.find('p2', 'characters', BLK2))).toBe(false);
  });

  it('a [Blocker] with more than 2000 power still blocks (the power is read when [When Attacking] resolves)', () => {
    const g = start();
    expect(canBlockWith(g, g.find('p2', 'characters', BLK7))).toBe(true);
  });

  it('without a DON!! given the ability does not fire: the 2000-power [Blocker] can block', () => {
    const g = start(0);
    expect(canBlockWith(g, g.find('p2', 'characters', BLK2))).toBe(true);
  });

  it('a Blocker pumped above 2000 before the attack is not locked (current power)', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 9, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [BLK2] },
    );
    boost(g, g.find('p2', 'characters', BLK2), 1000);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canBlockWith(g, g.find('p2', 'characters', BLK2))).toBe(true);
  });
});
