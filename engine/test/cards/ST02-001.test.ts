/** ST02-001 Eustass"Captain"Kid (Leader). */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { don, game, hand, pick, PLAIN_BLUE, trash, V } from './helpers.ts';
import { activate, offeredAb } from './helpers-eb01g1.ts';

const ID = 'ST02-001';
const A = 'set-active';

const start = (active = 5, handCards: string[] = [V.c1, V.c2], restLeader = true) => {
  const g = game(
    { leader: ID, hand: handCards, costArea: { active, rested: 0 } },
    { leader: PLAIN_BLUE },
  );
  if (restLeader) g.state = applyOp(g.state, { op: 'rest', card: g.leader('p1') }).state;
  return g;
};

describe('ST02-001 Eustass"Captain"Kid', () => {
  it('[Activate: Main] [Once Per Turn]: rests 3 DON!!, trashes 1 card from hand, sets the Leader active', () => {
    const g = start();
    expect(g.card(g.leader('p1')).rested).toBe(true);
    activate(g, g.leader('p1'), A);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 3 });
  });

  it('Q15: the Leader that already attacked can attack again after it is set active', () => {
    const g = start(5, [V.c1], false);
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    while (g.decider === 'p2') g.act({ type: 'trigger', activate: false });
    expect(g.card(g.leader('p1')).rested).toBe(true);
    activate(g, g.leader('p1'), A);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(
      g.isLegal({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2'), player: 'p1' }),
    ).toBe(true);
  });

  it('is Once Per Turn', () => {
    const g = start(8);
    activate(g, g.leader('p1'), A);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(offeredAb(g, g.leader('p1'), A)).toBe(false);
  });

  it('must not be offered with fewer than 3 active DON!! or an empty hand', () => {
    expect(offeredAb(start(2), start(2).leader('p1'), A)).toBe(false);
    const g = start(5, []);
    expect(offeredAb(g, g.leader('p1'), A)).toBe(false);
  });
});
