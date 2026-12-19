/** OP04-081 Cavendish. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, none, pick, trash, V } from './helpers.ts';
import { canAccept, canAttack, canPick, mk, OTHER_LEADER } from './helpers-op04g4.ts';

const ID = 'OP04-081';
const start = (don = 1, leaderRested = false) =>
  mk(
    {
      leader: { card: OTHER_LEADER, rested: leaderRested },
      characters: [{ card: ID, don }],
      deck: [V.c1, V.c2, V.c3],
    },
    { characters: [V.c1, V.c2, V.c3] },
    10 - don,
  );
const cav = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP04-081 Cavendish', () => {
  it('[DON!! x1] can also attack active Characters; without DON!! it cannot', () => {
    const g = start(1);
    expect(canAttack(g, cav(g), g.find('p2', 'characters', V.c3))).toBe(true);
    const h = start(0);
    expect(canAttack(h, cav(h), h.find('p2', 'characters', V.c3))).toBe(false);
  });

  it('[When Attacking] rest your Leader: K.O. a Character with cost 1 or less, then trash 2 from the deck', () => {
    const g = start();
    g.act({ type: 'attack', attacker: cav(g), target: g.leader('p2') });
    accept(g);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2, V.c3]);
    expect(trash(g, 'p1')).toEqual([V.c2, V.c1]);
  });

  it('QA-OP04 Q48: "up to 1" may take nobody, but the 2-card deck trash is mandatory', () => {
    const g = start();
    g.act({ type: 'attack', attacker: cav(g), target: g.leader('p2') });
    accept(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(trash(g, 'p1')).toEqual([V.c2, V.c1]);
  });

  it('declining the Leader rest does nothing', () => {
    const g = start();
    g.act({ type: 'attack', attacker: cav(g), target: g.leader('p2') });
    decline(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(trash(g, 'p1')).toEqual([]);
    expectDecision(g, 'block', 'p2');
  });

  it('must not fire with an already rested Leader', () => {
    const g = start(1, true);
    g.act({ type: 'attack', attacker: cav(g), target: g.leader('p2') });
    if (g.legal().some((a) => a.type === 'optional')) expect(canAccept(g)).toBe(false);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
});
