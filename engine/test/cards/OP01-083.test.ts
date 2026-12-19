/** OP01-083 Mr.1(Daz.Bonez). */
import { describe, expect, it } from 'vitest';
import { times } from './helpers.ts';
import { BW_EVENT, BW_L, inert, mk, OTHER_L, V } from './helpers-op01g4.ts';

const ID = 'OP01-083';
const BASE = 4000; // 3000 printed + 1000 for the DON!! card given, on your turn
const start = (events: number, don = 1, leader = BW_L) => {
  const g = mk({
    leader,
    characters: [{ card: ID, don }],
    trash: [...times(events, BW_EVENT), V.c1],
  });
  inert(g, BW_EVENT);
  return g;
};
const power = (g: ReturnType<typeof start>) => g.power(g.find('p1', 'characters', ID));

describe('OP01-083 Mr.1(Daz.Bonez)', () => {
  it('[DON!! x1][Your Turn]: +1000 power for every 2 Events in your trash', () => {
    expect(power(start(0))).toBe(BASE);
    expect(power(start(2))).toBe(BASE + 1000);
    expect(power(start(4))).toBe(BASE + 2000);
  });

  it('an odd Event does not count (1 -> +0, 3 -> +1000, 5 -> +2000); Characters in the trash do not count', () => {
    expect(power(start(1))).toBe(BASE);
    expect(power(start(3))).toBe(BASE + 1000);
    expect(power(start(5))).toBe(BASE + 2000);
  });

  it('without a DON!! card given there is no bonus', () => {
    expect(power(start(4, 0))).toBe(3000);
  });

  it('with a Leader that is not {Baroque Works} there is no bonus', () => {
    expect(power(start(4, 1, OTHER_L))).toBe(BASE);
  });

  it('only on your turn: on the opponent turn the power is the base', () => {
    const g = start(4);
    expect(power(g)).toBe(BASE + 2000);
    g.act({ type: 'endTurn' });
    expect(power(g)).toBe(3000); // no given-DON bonus on the opponent turn either
  });
});
