/** OP06-028 Zeo. */
import { describe, expect, it } from 'vitest';
import { dec, don, expectDecision, hand, option, V } from './helpers.ts';
import { attackLeader, mk } from './helpers-a09g1.ts';

const ID = 'OP06-028';
const NFP = 'OP06-020';
const CA = { active: 3, rested: 2 };
const zeo = { card: ID, don: 1 };

describe('OP06-028 Zeo', () => {
  it('[DON!! x1][When Attacking] with a {New Fish-Man Pirates} Leader: set up to 1 DON!! active, +1000 power, then add 1 Life to hand', () => {
    const g = mk({ leader: NFP, characters: [zeo], costArea: CA, life: [V.c1, V.c2, V.c3] });
    const id = g.find('p1', 'characters', ID);
    attackLeader(g, id);
    expectDecision(g, 'choose', 'p1');
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 1 });
    expect(g.power(id)).toBe(3000 + 1000 + 1000);
    expect(g.life('p1')).toBe(2);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('the Life card is added even when no DON!! was set active (QA-OP06 Q14)', () => {
    const g = mk({ leader: NFP, characters: [zeo], costArea: CA, life: [V.c1, V.c2] });
    attackLeader(g, g.find('p1', 'characters', ID));
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
    expect(g.life('p1')).toBe(1);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });

  it('with another Leader nothing happens', () => {
    const g = mk({ characters: [zeo], costArea: CA, life: [V.c1, V.c2] });
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(g.life('p1')).toBe(2);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(4000);
  });

  it('needs a DON!! given: without it the ability does not trigger', () => {
    const g = mk({ leader: NFP, characters: [ID], costArea: CA, life: [V.c1, V.c2] });
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(g.life('p1')).toBe(2);
  });

  it('the Life card is taken from the top and added to the hand, not by damage (no [Trigger])', () => {
    const g = mk({ leader: NFP, characters: [zeo], costArea: CA, life: [V.c3, V.c2] });
    attackLeader(g, g.find('p1', 'characters', ID));
    option(g, '1');
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(dec(g)?.kind).toBe('block');
  });
});
