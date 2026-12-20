/** ST07-015 Soul Pocus. QA-ST07 Q9, Q10, Q11, Q12. */
import { withKeywords } from '../../src/testing.ts';
import { describe, expect, it } from 'vitest';
import {
  dec,
  expectDecision,
  hand,
  ids,
  mk,
  mode,
  p2Attacks,
  play,
  toLife,
  V,
} from './helpers-st0109g5.ts';

const ID = 'ST07-015';
const start = (p1: object = {}, p2: object = {}) => {
  const g = mk(
    { hand: [ID], life: [V.c1, V.c2, V.c3], deck: [V.c4, V.c5, V.c6], ...p1 },
    { life: [V.c5, V.c6, V.c7], ...p2 },
  );
  play(g, ID);
  return g;
};

describe('ST07-015 Soul Pocus', () => {
  it('[Main]: the opponent chooses one of two modes', () => {
    const g = start();
    expectDecision(g, 'choose', 'p2');
    expect(dec(g)!.options).toHaveLength(2);
  });

  it('Q9: the trash mode trashes the top Life card of the player who did not activate it', () => {
    const g = start();
    mode(g, 0);
    expect(ids(g, 'p2', 'life')).toEqual([V.c6, V.c7]);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c5]);
    expect(ids(g, 'p1', 'life')).toHaveLength(3);
  });

  it("Q10: the add mode adds the top card of the activating player's deck to the top of that player's Life", () => {
    const g = start();
    mode(g, 1);
    expect(ids(g, 'p1', 'life')).toEqual([V.c4, V.c1, V.c2, V.c3]);
    expect(ids(g, 'p2', 'life')).toHaveLength(3);
  });

  it('Q11: the trash mode may be chosen when the opponent has 0 Life cards; nothing happens', () => {
    const g = start({}, { life: [] });
    mode(g, 0);
    expect(ids(g, 'p2', 'life')).toEqual([]);
    expect(ids(g, 'p2', 'trash')).toEqual([]);
  });

  it('[Trigger]: activates the [Main] effect', () => {
    const g = p2Attacks(
      { life: [ID, V.c1], deck: [V.c4, V.c5, V.c6] },
      { life: [V.c5, V.c6, V.c7] },
    );
    toLife(g);
    expect(dec(g)?.kind).toBe('trigger');
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p2');
    mode(g, 1);
    expect(ids(g, 'p1', 'life')).toEqual([V.c4, V.c1]);
    expect(ids(g, 'p1', 'trash')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('Q12: with a Double Attack the Life card is added before the second damage is processed', () => {
    const g = p2Attacks(
      { life: [ID, V.c1], deck: [V.c2, V.c5, V.c6] },
      { life: [V.c5, V.c6, V.c7] },
    );
    g.state = withKeywords(g.state, 'OP01-103', ['Double Attack']);
    toLife(g);
    g.act({ type: 'trigger', activate: true });
    mode(g, 1);
    expect(dec(g)?.kind).toBe('trigger');
    g.act({ type: 'trigger', activate: false });
    // The second damage checks the card just added on top (V.c2, a [Trigger] card), not V.c1.
    expect(ids(g, 'p1', 'life')).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });
});
