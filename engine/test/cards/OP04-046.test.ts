/** OP04-046 Queen. */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, expectDecision, hand, none, pick, play, PURPLE } from './helpers.ts';
import { AKP_LEADER, BW_LEADER, canPick, ICE, ids, mk, PLAGUE, settle } from './helpers-op04g3.ts';

const ID = 'OP04-046';
const DECK7 = [PLAGUE, BLUE, ICE, PLAGUE, PURPLE, BLUE, BLUE, ICE, BLUE];
const start = (leader = AKP_LEADER, deck = DECK7) =>
  mk({ leader, hand: [ID], deck, costArea: { active: 4, rested: 0 } });

describe('OP04-046 Queen', () => {
  it('[On Play] with an {Animal Kingdom Pirates} Leader: looks at 7 and reveals a total of up to 2 [Plague Rounds] or [Ice Oni]', () => {
    const g = start();
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'deck', PLAGUE, 0), g.find('p1', 'deck', ICE)]);
    settle(g);
    expect(hand(g, 'p1').sort()).toEqual([ICE, PLAGUE].sort());
    // The other 5 of the 7 go to the bottom; the 2 unlooked cards stay on top.
    expect(g.zone('p1', 'deck')).toHaveLength(7);
    expect(ids(g, 'p1', 'deck').slice(0, 2)).toEqual([ICE, BLUE]);
  });

  it('Q33: both cards may have the same name (2 [Plague Rounds])', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'deck', PLAGUE, 0), g.find('p1', 'deck', PLAGUE, 1)]);
    settle(g);
    expect(hand(g, 'p1')).toEqual([PLAGUE, PLAGUE]);
  });

  it('"up to": a total of 1 or none is allowed, and a third card cannot be taken', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'deck', PLAGUE, 0), g.find('p1', 'deck', PLAGUE, 1)]);
    // The 2-card limit is reached: the Ice Oni among the 7 is no longer pickable.
    expect(canPick(g, g.find('p1', 'deck', ICE))).toBe(false);
    settle(g);
    const h = start();
    play(h, ID);
    none(h);
    settle(h);
    expect(hand(h, 'p1')).toEqual([]);
  });

  it('only the 7 looked-at cards count: an [Ice Oni] in the 8th place is not offered', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', ICE, 1))).toBe(false);
  });

  it('with a Leader that lacks {Animal Kingdom Pirates} nothing is looked at', () => {
    const g = start(BW_LEADER);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
  });
});
