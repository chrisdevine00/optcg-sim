/**
 * EB01-031 Kalifa (Character, Purple, cost 5, 5000, Counter +1000, {Galley-La Company}/{Water Seven}).
 * "[On Play] DON!! −1: If your Leader has the [Water Seven] type, add up to 2 Character cards with a
 * cost of 4 or less from your trash to your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  chars,
  choose,
  chooseNone,
  D,
  decline,
  donOnField,
  EVENT_SCENERY,
  game,
  hand,
  LD,
  maxOf,
  kind,
  offeredCards,
  payDon,
  play,
  trash,
  VN,
  yesIfAsked,
} from './helpers-eb01-ind-g2.ts';

const K = 'EB01-031';

function kalifa(leader: string = LD.waterSeven, trashCards: string[] = [VN.c2, VN.c3, VN.c4]) {
  const g = game(leader, { hand: [K], trash: trashCards });
  play(g, g.find('p1', 'hand', K));
  return g;
}

describe('EB01-031 Kalifa', () => {
  it('is played to the field as a 5000 power Character', () => {
    const g = kalifa();
    expect(chars(g)).toEqual([K]);
    expect(g.power(g.find('p1', 'characters', K))).toBe(5000);
  });

  it('[On Play] DON!! −1 with a [Water Seven] Leader: returns 1 DON!! and adds Characters from the trash', () => {
    const g = kalifa();
    expect(yesIfAsked(g)).toBe(true);
    payDon(g, 1);
    // cost 5 rested 5 of 10; DON!! -1 returns one of the 10 on the field
    expect(donOnField(g, 'p1')).toBe(9);
    expect(D(g, 'p1').deck).toBe(1);
    choose(g, [g.find('p1', 'trash', VN.c2), g.find('p1', 'trash', VN.c3)]);
    expect(hand(g)).toEqual([VN.c2, VN.c3].sort());
    expect(trash(g)).toEqual([VN.c4]);
  });

  it('only Characters with a cost of 4 or less are offered (not cost 5, not Events)', () => {
    const g = kalifa(LD.waterSeven, [VN.c2, VN.c4, VN.c5, EVENT_SCENERY, VN.c6]);
    yesIfAsked(g);
    payDon(g, 1);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([VN.c2, VN.c4].sort());
  });

  it('"up to 2": the pick is capped at 2', () => {
    const g = kalifa();
    yesIfAsked(g);
    payDon(g, 1);
    expect(maxOf(g)).toBe(2);
  });

  it('"up to 2": may take just 1', () => {
    const g = kalifa();
    yesIfAsked(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'trash', VN.c3)]);
    expect(hand(g)).toEqual([VN.c3]);
    expect(trash(g)).toEqual([VN.c2, VN.c4].sort());
  });

  it('"up to 2": may take none', () => {
    const g = kalifa();
    yesIfAsked(g);
    payDon(g, 1);
    chooseNone(g);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toHaveLength(3);
  });

  it('a Leader without the [Water Seven] type: the DON!! cost may be paid but nothing is added', () => {
    const g = kalifa(LD.luffy);
    if (yesIfAsked(g)) payDon(g, 1);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toHaveLength(3);
  });

  it('declining the DON!! −1 returns no DON!! and adds nothing', () => {
    const g = kalifa();
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(donOnField(g, 'p1')).toBe(10);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toHaveLength(3);
  });

  it('DON!! −1 can return a rested DON!!: with only 5 DON!! (all rested to pay the cost) the effect still works', () => {
    const g = game(LD.waterSeven, {
      hand: [K],
      trash: [VN.c2],
      costArea: { active: 5, rested: 0 },
    });
    play(g, g.find('p1', 'hand', K));
    expect(donOnField(g, 'p1')).toBe(5);
    expect(yesIfAsked(g)).toBe(true);
    payDon(g, 1, 'costRested');
    expect(donOnField(g, 'p1')).toBe(4);
    choose(g, [g.find('p1', 'trash', VN.c2)]);
    expect(hand(g)).toEqual([VN.c2]);
  });

  it('an empty trash: nothing to add and no error', () => {
    const g = kalifa(LD.waterSeven, []);
    yesIfAsked(g);
    payDon(g, 1);
    expect(hand(g)).toEqual([]);
  });
});
