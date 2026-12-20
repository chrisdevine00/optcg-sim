/** ST07-016 Power Mochi. */
import { describe, expect, it } from 'vitest';
import {
  dec,
  expectDecision,
  hand,
  ids,
  option,
  p2Attacks,
  passBlock,
  pick,
  toLife,
  V,
} from './helpers-st0109g5.ts';

const ID = 'ST07-016';
const counterState = (p1: object = {}, p2: object = {}) => {
  const g = p2Attacks(
    { hand: [ID], life: [V.c1, V.c2, V.c3], ...p1 },
    { life: [V.c5, V.c6, V.c7], ...p2 },
  );
  passBlock(g);
  return g;
};
const useCounter = (g: ReturnType<typeof counterState>) =>
  g.act({ type: 'activate', card: g.find('p1', 'hand', ID), ability: 'counter' });

describe('ST07-016 Power Mochi', () => {
  it('[Counter]: look at your own top Life card, place it at the bottom; then your Leader gains +2000 power during this battle', () => {
    const g = counterState();
    const base = g.power(g.leader('p1'))!;
    useCounter(g);
    option(g, 'you');
    option(g, 'bottom');
    pick(g, [g.leader('p1')]);
    expect(ids(g, 'p1', 'life')).toEqual([V.c2, V.c3, V.c1]);
    expect(g.power(g.leader('p1'))).toBe(base + 2000);
  });

  it("may look at your opponent's top Life card instead and place it at the top", () => {
    const g = counterState();
    useCounter(g);
    option(g, 'opponent');
    option(g, 'top');
    pick(g, [g.leader('p1')]);
    expect(ids(g, 'p2', 'life')).toEqual([V.c5, V.c6, V.c7]);
    expect(ids(g, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
  });

  it("the opponent's top Life card may be placed at the bottom", () => {
    const g = counterState();
    useCounter(g);
    option(g, 'opponent');
    option(g, 'bottom');
    pick(g, [g.leader('p1')]);
    expect(ids(g, 'p2', 'life')).toEqual([V.c6, V.c7, V.c5]);
  });

  it('"up to 1": looking at none still gives the +2000 (the "Then" does not depend on the look)', () => {
    const g = counterState();
    const base = g.power(g.leader('p1'))!;
    useCounter(g);
    option(g, 'none');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(base + 2000);
  });

  it('the +2000 may go to a Character and ends with the battle', () => {
    const g = counterState({ characters: [V.c3] });
    const c = g.find('p1', 'characters', V.c3);
    useCounter(g);
    option(g, 'none');
    pick(g, [c]);
    expect(g.power(c)).toBe(7000);
    g.act({ type: 'endCounter' });
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.power(c)).toBe(5000);
  });

  it('[Trigger]: draw 1 card, then look at a Life card and place it at the top or bottom', () => {
    const g = p2Attacks(
      { life: [ID, V.c1, V.c2], deck: [V.c4, V.c5] },
      { life: [V.c5, V.c6, V.c7] },
    );
    toLife(g);
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([V.c4]);
    expectDecision(g, 'choose', 'p1');
    option(g, 'opponent');
    option(g, 'bottom');
    expect(ids(g, 'p2', 'life')).toEqual([V.c6, V.c7, V.c5]);
    expect(ids(g, 'p1', 'trash')).toEqual([ID]);
  });
});
