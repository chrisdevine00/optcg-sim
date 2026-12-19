/** EB01-027 Mr.1(Daz.Bonez). */
import { describe, expect, it } from 'vitest';
import { hand, pick, play, PLAIN_PURPLE, trash, V } from './helpers.ts';
import { BW_LEADER, EVENT, mk } from './helpers-eb01g1.ts';

const ID = 'EB01-027';
const BASE = 6000;

describe('EB01-027 Mr.1(Daz.Bonez)', () => {
  const start = (events: number, leader = BW_LEADER) =>
    mk({ leader, characters: [ID], trash: Array.from({ length: events }, () => EVENT) });
  const pw = (g: ReturnType<typeof start>) => g.power(g.find('p1', 'characters', ID));

  it('with a {Baroque Works} Leader: +1000 for every 2 Events in your trash', () => {
    expect(pw(start(2))).toBe(BASE + 1000);
    expect(pw(start(4))).toBe(BASE + 2000);
    expect(pw(start(5))).toBe(BASE + 2000);
  });

  it('boundary: 1 Event is no bonus', () => {
    expect(pw(start(1))).toBe(BASE);
  });

  it('only Events count: other cards in the trash do not', () => {
    const g = mk({ leader: BW_LEADER, characters: [ID], trash: [V.c1, V.c2, V.c3, V.c4, EVENT] });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(BASE);
  });

  it('must not apply with a Leader that is not {Baroque Works}', () => {
    expect(pw(start(6, PLAIN_PURPLE))).toBe(BASE);
  });

  it('[On Play]: draws 2, then trashes exactly 1 card from the hand (a drawn card may be it)', () => {
    const g = mk({ leader: BW_LEADER, hand: [ID, V.c1], deck: [V.c2, V.c3, V.c4, V.c5] });
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c3]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
  });
});
