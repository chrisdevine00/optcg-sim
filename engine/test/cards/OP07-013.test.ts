/** OP07-013 Masked Deuce. */
import { describe, expect, it } from 'vitest';
import {
  ACE_C,
  ACE_LEADER,
  BLUE,
  expectDecision,
  finishOrder,
  hand,
  mk,
  none,
  pick,
  play,
  RED1,
  RED_EVENT,
  V,
} from './helpers-op07g2.ts';
import { candidates } from './helpers-a10g1.ts';

const ID = 'OP07-013';
const BLUE_EVENT = 'OP03-056';
const start = (leader: string, deck: string[]) => {
  const g = mk({ leader, hand: [ID], deck });
  play(g, ID);
  return g;
};

describe('OP07-013 Masked Deuce', () => {
  it('[On Play]: with a [Portgas.D.Ace] Leader, looks at 5 and takes a [Portgas.D.Ace] or a red Event', () => {
    const g = start(ACE_LEADER, [BLUE, ACE_C, RED_EVENT, BLUE_EVENT, RED1, V.c1]);
    // Ace and the red Event qualify; a blue Event, a red Character and a vanilla do not.
    expect(candidates(g).sort()).toEqual(
      [g.find('p1', 'deck', ACE_C), g.find('p1', 'deck', RED_EVENT)].sort(),
    );
    pick(g, [g.find('p1', 'deck', RED_EVENT)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([RED_EVENT]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c1); // the 6th card was not looked at
  });

  it('may take the [Portgas.D.Ace] card, or nothing', () => {
    const g = start(ACE_LEADER, [ACE_C, BLUE, BLUE, BLUE, BLUE]);
    pick(g, [g.find('p1', 'deck', ACE_C)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([ACE_C]);
    const h = start(ACE_LEADER, [ACE_C, BLUE, BLUE, BLUE, BLUE]);
    none(h);
    finishOrder(h);
    expect(hand(h, 'p1')).toEqual([]);
  });

  it('must not search when the Leader is not [Portgas.D.Ace]', () => {
    const g = start('ST01-001', [ACE_C, RED_EVENT, BLUE, BLUE, BLUE]);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p1', 'deck')[0]!.card).toBe(ACE_C);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('only the top 5 are looked at', () => {
    const g = start(ACE_LEADER, [BLUE, BLUE, BLUE, BLUE, BLUE, ACE_C]);
    expect(candidates(g)).toEqual([]);
  });
});
