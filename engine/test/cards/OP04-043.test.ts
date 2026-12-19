/** OP04-043 Ulti. */
import { describe, expect, it } from 'vitest';
import {
  at,
  attackLeader,
  canPick,
  dec,
  expectDecision,
  finishBattle,
  hand,
  mk,
  none,
  option,
  pick,
  V,
} from './helpers-op04g2.ts';

const ID = 'OP04-043';

describe('OP04-043 Ulti', () => {
  const start = (given: number) =>
    mk(
      { characters: [{ card: ID, don: given }, V.c1], costArea: { active: 10 - given, rested: 0 } },
      { characters: [V.c2, V.c3], deck: [V.c4, V.c5] },
    );
  const go = (g: ReturnType<typeof start>) => attackLeader(g, at(g, 'p1', 'characters', ID));

  it("[DON!! x1] [When Attacking]: returns a Character with a cost of 2 or less to its owner's hand, the activating player choosing the mode (Q32)", () => {
    const g = start(1);
    go(g);
    expect(canPick(g, at(g, 'p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c3))).toBe(false); // cost 3
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [at(g, 'p2', 'characters', V.c2)]);
    expectDecision(g, 'choose', 'p1'); // Q32: the activating player chooses hand or deck bottom
    option(g, '0');
    expect(hand(g, 'p2')).toEqual([V.c2]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
  });

  it("or places it at the bottom of its owner's deck", () => {
    const g = start(1);
    go(g);
    pick(g, [at(g, 'p2', 'characters', V.c2)]);
    option(g, '1');
    expect(hand(g, 'p2')).toEqual([]);
    const deck = g.zone('p2', 'deck').map((c) => c.card);
    expect(deck[deck.length - 1]).toBe(V.c2);
    expect(deck).toHaveLength(3);
  });

  it('Q31: your own Character may be chosen, and it goes to your hand', () => {
    const g = start(1);
    go(g);
    expect(canPick(g, at(g, 'p1', 'characters', V.c1))).toBe(true);
    pick(g, [at(g, 'p1', 'characters', V.c1)]);
    option(g, '0');
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('"up to 1": may choose nothing, and then no mode is asked', () => {
    const g = start(1);
    go(g);
    none(g);
    expect(dec(g)?.kind).toBe('block');
    finishBattle(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('must not fire without a DON!! card given', () => {
    const g = start(0);
    go(g);
    expect(dec(g)?.kind).toBe('block');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
