/** OP01-061 Kaido (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, addMost, dec, don, payDon, pick, V } from './helpers.ts';
import { koBy } from './helpers-w3s.ts';
import { koByEffect, mk, OPP } from './helpers-a09g1.ts';

const ID = 'OP01-061';
const KAMAZO = 'OP01-108'; // [On K.O.] DON!! -1: K.O. up to 1 Character with a cost of 5 or less
const start = (leaderDon: number, extra: object = {}) =>
  mk(
    {
      leader: { card: ID, don: leaderDon },
      characters: [V.c1],
      costArea: { active: 5, rested: 0 },
    },
    { characters: [V.c1, V.c2] },
    extra,
  );

describe('OP01-061 Kaido', () => {
  it("[DON!! x1] [Your Turn]: when your opponent's Character is K.O.'d, add 1 DON!! from the DON!! deck, active", () => {
    const g = start(1);
    const before = don(g, 'p1');
    koByEffect(g, 'p2', V.c1);
    addMost(g);
    const after = don(g, 'p1');
    expect(after.active).toBe(before.active + 1);
    expect(after.deck).toBe(before.deck - 1);
  });

  it('[Once Per Turn]: a second K.O. the same turn adds nothing', () => {
    const g = start(1);
    koByEffect(g, 'p2', V.c1);
    addMost(g);
    const a = don(g, 'p1').active;
    koByEffect(g, 'p2', V.c2);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1').active).toBe(a);
  });

  it('without a DON!! given it does not fire', () => {
    const g = start(0);
    const a = don(g, 'p1').active;
    koByEffect(g, 'p2', V.c1);
    expect(don(g, 'p1').active).toBe(a);
  });

  it('does not fire on a K.O. of your own Character', () => {
    const g = start(1);
    const a = don(g, 'p1').active;
    koByEffect(g, 'p1', V.c1);
    expect(don(g, 'p1').active).toBe(a);
  });

  it("does not fire on the opponent's turn (QA-OP01 Q44: the condition is read at the K.O.)", () => {
    const g = start(1, OPP);
    const a = don(g, 'p1').active;
    koByEffect(g, 'p2', V.c1);
    expect(don(g, 'p1').active).toBe(a);
  });
  it("QA-OP01 Q44: a K.O. by DON!! -1 that returns the Leader's given DON!! does not fire it (the condition is read at the K.O.)", () => {
    const g = mk(
      { leader: { card: ID, don: 1 }, characters: [KAMAZO], costArea: { active: 0, rested: 0 } },
      { characters: [V.c1] },
    );
    const a = don(g, 'p1').active;
    koBy(g, 'p1', KAMAZO, 'p2');
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(don(g, 'p1').active).toBe(a);
  });
});
