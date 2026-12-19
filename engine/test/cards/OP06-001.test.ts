/** OP06-001 Uta (Leader). */
import { describe, expect, it } from 'vitest';
import {
  accept,
  addMost,
  decline,
  dec,
  don,
  expectDecision,
  hand,
  none,
  pick,
  trash,
  V,
} from './helpers.ts';
import { attackLeader, canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP06-001';
const FILM = 'P-015';
const FILM2 = 'ST05-012';

const start = (h: string[] = [FILM, V.c1], theirs: string[] = [V.c4, V.c1]) => {
  const g = mk({ leader: ID, hand: h, costArea: { active: 5, rested: 0 } }, { characters: theirs });
  attackLeader(g, g.leader('p1'));
  return g;
};

describe('OP06-001 Uta', () => {
  it('[When Attacking] trash a {FILM} card: -2000 power to up to 1 opponent Character this turn, then add 1 DON!! rested', () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p1', 'hand', FILM)]);
    expect(trash(g, 'p1')).toEqual([FILM]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    addMost(g);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(3000);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 1 });
    expect(dec(g)?.kind).toBe('block');
  });

  it('only {FILM} cards can be trashed for the cost', () => {
    const g = start([FILM, V.c1, FILM2]);
    accept(g);
    expect(canPick(g, g.find('p1', 'hand', FILM))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', FILM2))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
  });

  it('"up to 1": the DON!! is still added when no Character is chosen', () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p1', 'hand', FILM)]);
    none(g);
    addMost(g);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
    expect(don(g, 'p1').rested).toBe(1);
  });

  it('"You may": declining pays nothing and does nothing', () => {
    const g = start();
    decline(g);
    expect(hand(g, 'p1')).toEqual([FILM, V.c1]);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 0 });
    expect(dec(g)?.kind).toBe('block');
  });

  it('does not fire without a {FILM} card in hand, and only Characters are targets', () => {
    const g = start([V.c1]);
    // The hand is hidden, so the question is asked; the cost cannot be paid, so only "no" is legal.
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    decline(g);
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p1').rested).toBe(0);
    expect(trash(g, 'p1')).toEqual([]);
    const h = start();
    accept(h);
    pick(h, [h.find('p1', 'hand', FILM)]);
    expect(canPick(h, h.leader('p2'))).toBe(false);
  });
});
