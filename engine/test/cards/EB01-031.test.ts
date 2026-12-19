/** EB01-031 Kalifa. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  don,
  expectDecision,
  hand,
  none,
  payDon,
  pick,
  play,
  trash,
  V,
} from './helpers.ts';
import { canPick, mk, RED_LEADER, WS_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-031';
const EVENT = 'OP03-056';

describe('EB01-031 Kalifa', () => {
  it('[On Play] DON!! -1, Water Seven Leader: adds up to 2 Characters with cost 4 or less from the trash', () => {
    const g = mk({ leader: WS_LEADER, hand: [ID], trash: [V.c1, V.c2, V.c5, EVENT, V.c3] });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', V.c5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p1', 'trash', EVENT))).toBe(false); // not a Character
    pick(g, [g.find('p1', 'trash', V.c1), g.find('p1', 'trash', V.c3)]);
    expect(hand(g, 'p1').sort()).toEqual([V.c1, V.c3].sort());
    expect(trash(g, 'p1').sort()).toEqual([V.c2, V.c5, EVENT].sort());
    expect(don(g, 'p1').active).toBe(10 - 5 - 1); // cost 5 paid, 1 returned
  });

  it('"up to 2": one card, or none, is allowed', () => {
    const g = mk({ leader: WS_LEADER, hand: [ID], trash: [V.c1, V.c2] });
    play(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p1', 'trash', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    const h = mk({ leader: WS_LEADER, hand: [ID], trash: [V.c1] });
    play(h, ID);
    accept(h);
    payDon(h);
    none(h);
    expect(hand(h, 'p1')).toEqual([]);
  });

  it('is gated on the Leader: without the {Water Seven} type nothing is added (the DON!! is still returned)', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], trash: [V.c1] });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(don(g, 'p1').active).toBe(10 - 5 - 1);
    expectDecision(g, 'main', 'p1');
  });

  it('the DON!! -1 cost is optional: declining adds nothing and returns no DON!!', () => {
    const g = mk({ leader: WS_LEADER, hand: [ID], trash: [V.c1] });
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(don(g, 'p1').active).toBe(5);
  });
});
