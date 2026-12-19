/** OP07-037 More Pizza!!. */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
  expectDecision,
  finishOrder,
  hand,
  mk,
  none,
  pick,
  play,
  SN4,
  SN5,
  trigGame,
  V,
} from './helpers-op07g2.ts';
import { candidates } from './helpers-a10g1.ts';

const ID = 'OP07-037';
const start = (deck: string[]) => {
  const g = mk({ hand: [ID], deck });
  play(g, ID);
  return g;
};

describe('OP07-037 More Pizza!!', () => {
  it('[Main]: looks at 5, adds a [Supernovas] type card other than [More Pizza!!], rest to the bottom', () => {
    const g = start([BLUE, SN5, ID, SN4, V.c1, V.c2]);
    expectDecision(g, 'choose', 'p1');
    // Two {Supernovas} Characters; the other [More Pizza!!] is a {Supernovas} card but excluded.
    expect(candidates(g).sort()).toEqual(
      [g.find('p1', 'deck', SN5), g.find('p1', 'deck', SN4)].sort(),
    );
    pick(g, [g.find('p1', 'deck', SN4)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([SN4]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c2); // the 6th card was not looked at
  });

  it('"up to 1": may take nothing', () => {
    const g = start([SN5, BLUE, BLUE, BLUE, BLUE]);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('only the top 5 are looked at', () => {
    const g = start([BLUE, BLUE, BLUE, BLUE, BLUE, SN5]);
    expect(candidates(g)).toEqual([]);
  });

  it('[Trigger]: draws 1 card', () => {
    const g = trigGame(ID, { deck: [V.c1, V.c2] });
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });
});
