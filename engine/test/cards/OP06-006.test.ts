/** OP06-006 Saga. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, V } from './helpers.ts';
import { attackLeader, canPick, finishBattle, koByEffect, mk } from './helpers-a09g1.ts';

const ID = 'OP06-006';
const FILM = 'P-015';
const CA = { active: 5, rested: 0 };
const saga = { card: ID, don: 1 };

describe('OP06-006 Saga', () => {
  it('[DON!! x1][When Attacking]: +1000 power until the start of your next turn', () => {
    const g = mk({ characters: [saga, FILM], costArea: CA });
    const id = g.find('p1', 'characters', ID);
    attackLeader(g, id);
    expect(g.power(id)).toBe(7000);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    pick(g, [g.find('p1', 'characters', FILM)]);
    expect(g.power(id)).toBe(6000); // p2's turn: the +1000 stays, the DON!! bonus is only on your turn
    g.act({ type: 'endTurn' });
    expect(g.power(id)).toBe(5000); // the +1000 ended; the DON!! was returned at the Refresh Phase
  });

  it('at the end of the turn you trash 1 of your {FILM} Characters (a non-{FILM} one is never offered)', () => {
    const g = mk({ characters: [saga, FILM, V.c1], costArea: CA });
    attackLeader(g, g.find('p1', 'characters', ID));
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', FILM))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'characters', FILM)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([FILM]);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([ID, V.c1].sort());
  });

  it('Saga itself is a {FILM} Character and may be the one trashed (alone: trashed at once)', () => {
    const g = mk({ characters: [saga], costArea: CA });
    attackLeader(g, g.find('p1', 'characters', ID));
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('still trashes a {FILM} Character at the end of the turn when Saga has left the field (QA-OP06 Q2)', () => {
    const g = mk({ characters: [saga, FILM], costArea: CA });
    attackLeader(g, g.find('p1', 'characters', ID));
    koByEffect(g, 'p1', ID);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'characters', FILM)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(FILM);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('must not fire without a DON!! given', () => {
    const g = mk({ characters: [ID, FILM], costArea: CA });
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.zone('p1', 'characters')).toHaveLength(2);
  });
});
