/** ST38-017 I've Won. Soon the Poison Will Start to Take Effect.. */
import { describe, expect, it } from 'vitest';
import { none, pick, PLAIN_BLUE, play, trash, V } from './helpers.ts';
import { char, field, mine, MR9, offered, trig } from './helpers-st37.ts';

const ID = 'ST38-017';

describe("ST38-017 I've Won. Soon the Poison Will Start to Take Effect.", () => {
  const main = () => {
    const g = mine(
      { leader: PLAIN_BLUE, hand: [ID], characters: [MR9, V.c1] },
      { characters: [V.c5, V.c6] },
    );
    play(g, ID);
    return g;
  };
  it("[Main] K.O.s up to 1 opponent's Character with a cost of 5 or less, then up to 1 of your Baroque Works Characters", () => {
    const g = main();
    expect(offered(g)).toEqual([V.c5]);
    pick(g, [char(g, 'p2', V.c5)]);
    expect(offered(g)).toEqual([MR9]);
    pick(g, [char(g, 'p1', MR9)]);
    expect(field(g, 'p1')).toEqual([V.c1]);
    expect(field(g, 'p2')).toEqual([V.c6]);
  });
  it("QA: your own may be K.O.'d without one of the opponent's", () => {
    const g = main();
    none(g);
    pick(g, [char(g, 'p1', MR9)]);
    expect(field(g, 'p1')).toEqual([V.c1]);
    expect(field(g, 'p2')).toEqual([V.c5, V.c6]);
  });
  it("QA: the opponent's may be K.O.'d without one of your own", () => {
    const g = main();
    pick(g, [char(g, 'p2', V.c5)]);
    none(g);
    expect(field(g, 'p1')).toEqual([MR9, V.c1]);
  });
  it('[Trigger] activates the [Main] effect', () => {
    const g = trig(ID, { leader: PLAIN_BLUE }, [V.c5]);
    g.act({ type: 'trigger', activate: true });
    expect(offered(g)).toEqual([V.c5]);
    pick(g, [char(g, 'p2', V.c5)]);
    expect(trash(g, 'p2')).toEqual([V.c5]);
  });
});
