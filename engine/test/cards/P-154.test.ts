/** P-154 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  don,
  expectDecision,
  payDon,
  pick,
  PLAIN_BLUE,
  play,
  V,
} from './helpers.ts';
import { canAccept, field, mine, offered } from './helpers-st37.ts';

const ID = 'P-154';

describe('P-154 Monkey.D.Luffy', () => {
  const ACE_L = 'OP13-002';
  const start = (leader: string, active = 9) => {
    const g = mine({
      leader,
      hand: [ID, 'P-153', 'OP07-119', V.c1],
      costArea: { active, rested: 0 },
    });
    play(g, ID);
    return g;
  };
  it('[On Play] rest 3 DON!!: with an Ace Leader, plays up to 1 [Portgas.D.Ace] with 8000 power or less', () => {
    const g = start(ACE_L);
    accept(g);
    payDon(g);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 9 });
    // OP07-119 Ace has 10000 power.
    expect(offered(g)).toEqual(['P-153']);
    pick(g, [g.find('p1', 'hand', 'P-153')]);
    expect(field(g, 'p1')).toEqual([ID, 'P-153']);
  });
  it('with another Leader the DON!! are rested for nothing', () => {
    const g = start(PLAIN_BLUE);
    accept(g);
    payDon(g);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 9 });
    expectDecision(g, 'main', 'p1');
  });
  it('declined, or with 2 active DON!!, nothing is rested', () => {
    const g = start(ACE_L);
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 6 });
    const h = start(ACE_L, 8);
    expect(canAccept(h)).toBe(false);
  });
});
