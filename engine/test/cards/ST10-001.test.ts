/** ST10-001 Trafalgar Law (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, dec, don, expectDecision, hand, none, pick, trash, V } from './helpers.ts';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { activate, canPick, mk, offeredAb } from './helpers-st1011g1.ts';
import { shrink } from './helpers-a09g1.ts';

const ID = 'ST10-001';
const AB = 'activate';
const ids = (g: ReturnType<typeof mk>, p: 'p1' | 'p2', z: Parameters<typeof g.zone>[1]) =>
  g.zone(p, z).map((c) => c.card);

describe('ST10-001 Trafalgar Law', () => {
  it('[Activate: Main] DON!! -3: puts an opponent Character with 3000 power or less at the bottom of its deck, then plays a Character with cost 4 or less from the hand', () => {
    const g = mk({ leader: ID, hand: [V.c4] }, { characters: [V.c1], deck: [V.c2, V.c3] });
    activate(g, g.leader('p1'), AB);
    // DON!! -3 is the cost: it is paid before anything is asked.
    payAll(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(ids(g, 'p2', 'deck')).toEqual([V.c2, V.c3, V.c1]);
    pick(g, [g.find('p1', 'hand', V.c4)]);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c4]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('QA-ST10 Q1: with no opponent Character of 3000 power or less, the Character can still be played', () => {
    const g = mk({ leader: ID, hand: [V.c4] }, { characters: [V.c2] });
    activate(g, g.leader('p1'), AB);
    payAll(g);
    // The opponent's 4000-power Character is not a candidate: the move asks nothing (or at max 0).
    while (dec(g)?.kind === 'choose' && !canPick(g, g.find('p1', 'hand', V.c4))) none(g);
    pick(g, [g.find('p1', 'hand', V.c4)]);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c4]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2]);
  });

  it('QA-ST10 Q2: the Character may be left in hand and the opponent Character still moved (and the other way round)', () => {
    const a = mk({ leader: ID, hand: [V.c4] }, { characters: [V.c1] });
    activate(a, a.leader('p1'), AB);
    payAll(a);
    pick(a, [a.find('p2', 'characters', V.c1)]);
    none(a);
    expect(ids(a, 'p2', 'characters')).toEqual([]);
    expect(hand(a, 'p1')).toEqual([V.c4]);

    const b = mk({ leader: ID, hand: [V.c4] }, { characters: [V.c1] });
    activate(b, b.leader('p1'), AB);
    payAll(b);
    none(b);
    pick(b, [b.find('p1', 'hand', V.c4)]);
    expect(ids(b, 'p2', 'characters')).toEqual([V.c1]);
    expect(ids(b, 'p1', 'characters')).toEqual([V.c4]);
  });

  it('only power 3000 or less is moved, and only a Character with cost 4 or less is played', () => {
    const g = mk({ leader: ID, hand: [V.c5, V.c4] }, { characters: [V.c2, V.c1] });
    activate(g, g.leader('p1'), AB);
    payAll(g);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(canPick(g, g.find('p1', 'hand', V.c4))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c5))).toBe(false);
  });

  it('[Once Per Turn], and not offered with fewer than 3 DON!! on the field', () => {
    const g = mk({ leader: ID, hand: [V.c4] }, { characters: [V.c1] });
    activate(g, g.leader('p1'), AB);
    payAll(g);
    none(g);
    none(g);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
    const few = mk({ leader: ID, costArea: { active: 2, rested: 0 } });
    expect(offeredAb(few, few.leader('p1'), AB)).toBe(false);
  });

  it("QA-ST10 Q14: OP05-100 Enel's replacement may answer the move (trash 1 Life instead)", () => {
    const ENEL = 'OP05-100';
    const g = mk({ leader: ID, hand: [V.c4] }, { characters: [ENEL] });
    g.state = withAbilities(g.state, ENEL, [
      {
        id: 'enel',
        kind: 'replacement',
        replaces: { leaveField: { from: 'self', owner: 'you' }, cause: 'opponentEffect' },
        optional: true,
        oncePerTurn: true,
        instead: [{ trashLife: 1 }],
      } as unknown as Ability,
    ]);
    shrink(g, g.find('p2', 'characters', ENEL), 4000, 'p1');
    activate(g, g.leader('p1'), AB);
    payAll(g);
    pick(g, [g.find('p2', 'characters', ENEL)]);
    expectDecision(g, 'optional', 'p2');
    accept(g);
    expect(ids(g, 'p2', 'characters')).toEqual([ENEL]);
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(trash(g, 'p2')).toHaveLength(1);
  });
});

/** Answer the DON!! return choices of the DON!! -3 cost. */
function payAll(g: ReturnType<typeof mk>): void {
  for (let i = 0; i < 4; i++) {
    const a = g
      .legal()
      .find((x) => x.type === 'pick' && typeof x.choice === 'object' && 'from' in x.choice);
    if (!a) return;
    g.act(a as never);
  }
}
