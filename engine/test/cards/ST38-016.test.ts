/** ST38-016 Do You Realize Who I Am?!. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  BLUE,
  decline,
  don,
  expectDecision,
  hand,
  payDon,
  pick,
  PLAIN_BLUE,
  play,
  times,
  V,
} from './helpers.ts';
import { counterWith, mine, MR9, offered } from './helpers-st37.ts';

const ID = 'ST38-016';

describe('ST38-016 Do You Realize Who I Am?!', () => {
  const main = () => {
    const g = mine({
      leader: PLAIN_BLUE,
      hand: [ID],
      trash: [MR9, V.c1],
      costArea: { active: 2, rested: 0 },
    });
    play(g, ID);
    return g;
  };
  it('[Main] rest 1 DON!!: adds up to 1 Baroque Works card from your trash to your hand', () => {
    const g = main();
    accept(g);
    payDon(g);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 2 });
    // This Event is in the trash by then and has the type too.
    expect(offered(g)).toEqual([ID, MR9].sort());
    pick(g, [g.find('p1', 'trash', MR9)]);
    expect(hand(g, 'p1')).toEqual([MR9]);
  });
  it('[Main] the cost may be declined', () => {
    const g = main();
    decline(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 1 });
  });
  it('QA: [Counter] with 9 other cards in the trash gives +4000 (it counts itself); with 8 it does not', () => {
    const g = counterWith(ID, { leader: PLAIN_BLUE, trash: times(9, BLUE) });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expectDecision(counterWith(ID, { leader: PLAIN_BLUE, trash: times(8, BLUE) }), 'counter', 'p1');
  });
});
