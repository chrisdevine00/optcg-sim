/** OP01-094 Kaido. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, payDon, play } from './helpers.ts';
import { AKP_L, mk, OTHER_L, V } from './helpers-op01g4.ts';

const ID = 'OP01-094';
const full = { active: 10, rested: 0 };
const chars = (g: ReturnType<typeof mk>, p: 'p1' | 'p2') =>
  g.zone(p, 'characters').map((c) => c.card);
const start = (leader: string, p1chars: string[] = [V.c3], p2chars: string[] = [V.c5, V.c7]) => {
  const g = mk(
    { leader, hand: [ID], characters: p1chars, costArea: full },
    { characters: p2chars },
  );
  play(g, ID);
  return g;
};

describe('OP01-094 Kaido', () => {
  it('[On Play] DON!! -6: with an {Animal Kingdom Pirates} Leader, K.O.s all Characters other than this Character', () => {
    const g = start(AKP_L);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(6);
    expect(chars(g, 'p1')).toEqual([ID]); // your own Character is K.O.'d too
    expect(chars(g, 'p2')).toEqual([]);
    expect(g.zone('p2', 'trash')).toHaveLength(2);
  });

  it("the Leaders are not K.O.'d (only Characters)", () => {
    const g = start(AKP_L);
    accept(g);
    payDon(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(g.leader('p1')).toBeDefined();
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });

  it("QA-OP01 Q77: with another Leader type the DON!! -6 may be paid and nothing is K.O.'d", () => {
    const g = start(OTHER_L);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(6);
    expect(chars(g, 'p1')).toEqual([V.c3, ID]);
    expect(chars(g, 'p2')).toEqual([V.c5, V.c7]);
    expectDecision(g, 'main', 'p1');
  });

  it('QA-OP01 Q78: "this Character" is this card alone: another Kaido of yours is K.O.\'d', () => {
    const g = start(AKP_L, [ID]);
    accept(g);
    payDon(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it("the DON!! -6 may be declined: nothing is returned and nothing K.O.'d", () => {
    const g = start(AKP_L);
    decline(g);
    expect(don(g, 'p1').deck).toBe(0);
    expect(chars(g, 'p2')).toEqual([V.c5, V.c7]);
  });
});
