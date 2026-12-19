/** OP05-078 Punk Rotten. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  addMost,
  ca,
  canPick,
  damageWith,
  decline,
  don,
  mk,
  payDon,
  pick,
  play,
  V,
} from './helpers-op05g3.ts';

const ID = 'OP05-078';
const KID_LEADER = 'ST02-001'; // {Kid Pirates}
const KID = 'OP05-074'; // {Kid Pirates} Character

describe('OP05-078 Punk Rotten', () => {
  const start = (leader = KID_LEADER) =>
    mk({ leader, hand: [ID], characters: [KID, V.c2], costArea: ca(4) }, {});

  it('[Main] DON!! -1: +5000 power to a {Kid Pirates} Leader or Character this turn', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false); // not {Kid Pirates}
    pick(g, [g.find('p1', 'characters', KID)]);
    expect(g.power(g.find('p1', 'characters', KID))).toBe(11000);
    expect(don(g, 'p1').deck).toBe(7); // 6 + 1 returned
  });
  it('can boost a {Kid Pirates} Leader', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(10000);
  });
  it('the DON!! -1 may be declined: no boost, no DON!! returned', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(g.power(g.find('p1', 'characters', KID))).toBe(6000);
  });
  it('with no {Kid Pirates} Leader or Character there is no target', () => {
    const g = mk({ leader: 'ST01-001', hand: [ID], characters: [V.c2], costArea: ca(4) });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(4000);
  });
  it('[Trigger]: adds up to 1 DON!! from the deck, active', () => {
    const g = damageWith(ID, { costArea: ca(2) });
    g.act({ type: 'trigger', activate: true });
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3 });
  });
});
