/** OP02-093 Smoker (Leader). */
import { describe, expect, it } from 'vitest';
import { game, none, PLAIN_BLUE, pick, V } from './helpers.ts';
import { applyOp } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import { activate, offeredAb } from './helpers-w3s.ts';

const ID = 'OP02-093';
const start = (don = 1, p1chars: string[] = [], p2chars: string[] = [V.c1]) =>
  game(
    { leader: { card: ID, don }, characters: p1chars, costArea: { active: 5, rested: 0 } },
    { leader: PLAIN_BLUE, characters: p2chars },
  );
/** Lower a Character's cost by 1 this turn, as another effect did. */
const lower = (g: TestGame, who: 'p1' | 'p2', card: string, nth = 0) => {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'cost',
      target: g.find(who, 'characters', card, nth),
      amount: -1,
      duration: { kind: 'thisTurn', turn: 3 },
      controller: who === 'p1' ? 'p2' : 'p1',
    },
  }).state;
};

describe('OP02-093 Smoker', () => {
  it('[DON!! x1][Activate: Main]: an opposing Character gets -1 cost; if a Character then has a cost of 0, +1000 power', () => {
    const g = start();
    activate(g, g.leader('p1'), 'main');
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.card(g.find('p2', 'characters', V.c1)).cost).toBe(0);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('QA-OP02 Q71: a different Character already at cost 0 counts, not only the one reduced', () => {
    const g = start(1, [], [V.c1, V.c3]);
    lower(g, 'p2', V.c1);
    activate(g, g.leader('p1'), 'main');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('must not give +1000 when no Character ends at cost 0', () => {
    const g = start(1, [], [V.c3]);
    activate(g, g.leader('p1'), 'main');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('"up to 1": may reduce nothing; the check still runs (a Character already at 0 gives +1000)', () => {
    const g = start(1, [], [V.c1]);
    lower(g, 'p2', V.c1);
    activate(g, g.leader('p1'), 'main');
    none(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('reading (R6): your own Character with a cost of 0 also counts', () => {
    const g = start(1, [V.c1], [V.c3]);
    lower(g, 'p1', V.c1);
    activate(g, g.leader('p1'), 'main');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('QA-OP02 Q72: +1000 once even with 2 Characters at cost 0', () => {
    const g = start(1, [], [V.c1, V.c1]);
    lower(g, 'p2', V.c1, 1);
    activate(g, g.leader('p1'), 'main');
    pick(g, [g.find('p2', 'characters', V.c1, 0)]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('[DON!! x1] is required, and it is once per turn', () => {
    const g = start(0);
    expect(offeredAb(g, g.leader('p1'), 'main')).toBe(false);
    const h = start(1);
    activate(h, h.leader('p1'), 'main');
    none(h);
    expect(offeredAb(h, h.leader('p1'), 'main')).toBe(false);
  });
});
