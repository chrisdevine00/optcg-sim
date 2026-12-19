/** OP04-051 Who's.Who. */
import { describe, expect, it } from 'vitest';
import { BLUE, hand, none, pick, play, PURPLE, V } from './helpers.ts';
import { AKP_CARD, canPick, ids, mk, settle, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-051';
const DECK = [BLUE, ID, AKP_CARD, V.c5, PURPLE, V.c4, BLUE];
const start = (deck = DECK) =>
  mk({ leader: WS_LEADER, hand: [ID], deck, costArea: { active: 1, rested: 0 } });

describe("OP04-051 Who's.Who", () => {
  it('[On Play] looks at 5 and adds up to 1 {Animal Kingdom Pirates} card to your hand', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'deck', AKP_CARD)]);
    settle(g);
    expect(hand(g, 'p1')).toEqual([AKP_CARD]);
    // 4 looked-at cards go to the bottom; the 2 beyond the 5 stay on top.
    expect(g.zone('p1', 'deck')).toHaveLength(6);
    expect(ids(g, 'p1', 'deck').slice(0, 2)).toEqual([V.c4, BLUE]);
  });

  it('"up to 1": nothing may be taken', () => {
    const g = start();
    play(g, ID);
    none(g);
    settle(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
  });

  it("another [Who's.Who] among the 5 is not a candidate", () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', AKP_CARD))).toBe(true);
  });

  it('a non-{Animal Kingdom Pirates} card is not a candidate, and the 6th card is not looked at', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', BLUE))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', V.c4, 1))).toBe(false);
  });
});
