/** P-030 Jinbe. QA-PROMO Q16. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import {
  canPick,
  cardsOf,
  dec,
  expectDecision,
  koedInBattle,
  mk,
  none,
  pick,
  V,
} from './helpers-st0109g7.ts';

const LEADER = 'ST03-001';
const JINBE = 'P-030';
const start = () =>
  koedInBattle(
    JINBE,
    { leader: LEADER, characters: [V.c3, V.c4] },
    { characters: [V.c1, V.c4] }, // p2: the 9000 attacker, then cost 1 and cost 4
  );

describe('P-030 Jinbe', () => {
  it("[On K.O.]: places up to 1 Character with a cost of 3 or less at the bottom of its owner's deck (the opponent's)", () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 4
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false); // cost 7, the attacker
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(cardsOf(g, 'p2', 'deck').at(-1)).toBe(V.c1);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7, V.c4]);
  });

  it('Q16: your own Character may be placed at the bottom of your deck', () => {
    const g = start();
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(cardsOf(g, 'p1', 'deck').at(-1)).toBe(V.c3);
  });

  it('only Characters on the field (no Leader) and the K.O.d Jinbe is in the trash', () => {
    const g = start();
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([JINBE]);
  });

  it('"up to 1": may place nothing', () => {
    const g = start();
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
  });

  it('does not trigger when Jinbe leaves the field another way (returned to hand)', () => {
    const g = mk({ characters: [JINBE] }, { characters: [V.c1] });
    g.state = applyOp(g.state, {
      op: 'bounce',
      card: g.find('p1', 'characters', JINBE),
      by: 'p2',
    }).state;
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});
