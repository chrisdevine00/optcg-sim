/** ST38-015 Don't Be So Full of Yourself. Fish Bait.. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, pick, PLAIN_PURPLE, play, V } from './helpers.ts';
import { BW_LEADER, char, counterWith, mine, mode, offered } from './helpers-st37.ts';

const ID = 'ST38-015';

describe("ST38-015 Don't Be So Full of Yourself. Fish Bait.", () => {
  const main = (leader: string) => {
    const g = mine({ leader, hand: [ID] }, { characters: [V.c2, V.c3] });
    play(g, ID);
    return g;
  };
  it('[Main] returns up to 1 Character with a cost of 2 or less to hand', () => {
    const g = main(BW_LEADER);
    mode(g, 0);
    expect(offered(g)).toEqual([V.c2]);
    pick(g, [char(g, 'p2', V.c2)]);
    expect(hand(g, 'p2')).toEqual([V.c2]);
  });
  it("or places it at the bottom of its owner's deck", () => {
    const g = main(BW_LEADER);
    mode(g, 1);
    pick(g, [char(g, 'p2', V.c2)]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c2);
  });
  it('[Main] with another Leader does nothing; [Counter] +3000 power needs no Leader type', () => {
    expectDecision(main(PLAIN_PURPLE), 'main', 'p1');
    const g = counterWith(ID, { leader: PLAIN_PURPLE });
    expect(g.power(g.leader('p1'))).toBe(8000);
  });
});
