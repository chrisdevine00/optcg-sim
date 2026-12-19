/**
 * EB01-033 Blueno (Character, Purple, cost 4, 5000, Counter +1000, {Water Seven}).
 * "[On Play] DON!! −1: If your Leader has the [Water Seven] type, play up to 1 [Water Seven] type
 * Character card with a cost of 5 other than [Blueno] from your hand or trash."
 */
import { describe, expect, it } from 'vitest';
import {
  chars,
  choose,
  chooseNone,
  D,
  decline,
  donOnField,
  game,
  hand,
  kind,
  LD,
  offeredCards,
  payDon,
  play,
  trash,
  VN,
  yesIfAsked,
} from './helpers-eb01-ind-g2.ts';

const B = 'EB01-033';

function blueno(leader: string = LD.waterSeven, p1: Record<string, unknown> = {}) {
  const g = game(leader, { hand: [B, VN.ws5], ...p1 });
  play(g, g.find('p1', 'hand', B));
  return g;
}

describe('EB01-033 Blueno', () => {
  it('[On Play] DON!! −1 with a [Water Seven] Leader: plays a [Water Seven] cost 5 Character from hand', () => {
    const g = blueno();
    expect(yesIfAsked(g)).toBe(true);
    payDon(g, 1);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', VN.ws5)]);
    expect(chars(g)).toEqual([B, VN.ws5].sort());
    expect(hand(g)).toEqual([]);
  });

  it('plays it from the trash too', () => {
    const g = blueno(LD.waterSeven, { hand: [B], trash: [VN.ws5] });
    yesIfAsked(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'trash', VN.ws5)]);
    expect(chars(g)).toEqual([B, VN.ws5].sort());
    expect(trash(g)).toEqual([]);
  });

  it('offers cards from both the hand and the trash', () => {
    const g = blueno(LD.waterSeven, { hand: [B, VN.ws5], trash: [VN.ws5] });
    yesIfAsked(g);
    payDon(g, 1);
    expect(offeredCards(g)).toEqual([VN.ws5, VN.ws5]);
  });

  it('only [Water Seven] Characters with cost exactly 5 are offered (not cost 2, not another type of cost 5)', () => {
    const g = blueno(LD.waterSeven, { hand: [B, VN.ws2, VN.c5, VN.ws5], trash: [VN.c4] });
    yesIfAsked(g);
    payDon(g, 1);
    expect(offeredCards(g)).toEqual([VN.ws5]);
  });

  it('the Character is played without paying its cost (DON!! only −1 from the cost of Blueno)', () => {
    const g = blueno();
    yesIfAsked(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', VN.ws5)]);
    // Blueno cost 4 rested 4, DON!! −1 returns 1: 9 on the field, 4 rested, no further payment
    expect(donOnField(g, 'p1')).toBe(9);
    expect(D(g, 'p1').rested).toBeLessThanOrEqual(4);
  });

  it('"up to 1": may play nothing', () => {
    const g = blueno();
    yesIfAsked(g);
    payDon(g, 1);
    chooseNone(g);
    expect(chars(g)).toEqual([B]);
    expect(hand(g)).toEqual([VN.ws5]);
  });

  it('a Leader without the [Water Seven] type plays nothing (the DON!! cost does not need the type)', () => {
    const g = blueno(LD.luffy);
    if (yesIfAsked(g)) payDon(g, 1);
    expect(chars(g)).toEqual([B]);
    expect(hand(g)).toEqual([VN.ws5]);
  });

  it('declining the DON!! −1 plays nothing and returns no DON!!', () => {
    const g = blueno();
    decline(g);
    expect(donOnField(g, 'p1')).toBe(10);
    expect(chars(g)).toEqual([B]);
  });

  it('no [Water Seven] cost 5 Character in hand or trash: nothing is played', () => {
    const g = blueno(LD.waterSeven, { hand: [B, VN.c5], trash: [VN.ws2] });
    yesIfAsked(g);
    payDon(g, 1);
    expect(chars(g)).toEqual([B]);
  });
});
