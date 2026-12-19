/** OP01-005 Uta. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP01-005';
const RED1 = 'OP01-010';
const RED2 = 'OP01-012';
const RED3 = 'OP01-023';
const RED4 = 'OP02-003'; // red, cost 4
const start = (trash: string[]) => {
  const g = mk({ hand: [ID], trash });
  play(g, ID);
  return g;
};

describe('OP01-005 Uta', () => {
  it('[On Play]: adds up to 1 red Character with a cost of 3 or less from your trash to your hand', () => {
    const g = start([RED2, V.c1]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'trash', RED2)]);
    expect(hand(g, 'p1')).toEqual([RED2]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c1]);
  });

  it('candidates: red Characters of cost 3 or less only (inclusive at 3)', () => {
    const g = start([RED1, RED3, RED4, V.c1]);
    expect(canPick(g, g.find('p1', 'trash', RED1))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', RED3))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', RED4))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(false);
  });

  it('"up to 1": may take nothing', () => {
    const g = start([RED2]);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('the pick is asked even with no match in the trash (no hidden-zone gate; the trash is public)', () => {
    const g = start([V.c1]);
    if (dec(g)?.kind === 'choose') none(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('another [Uta] is excluded by name', () => {
    const g = start([ID, RED2]);
    expect(canPick(g, g.find('p1', 'trash', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', RED2))).toBe(true);
  });
});
