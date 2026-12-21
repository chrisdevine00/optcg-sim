/** P-086 Trafalgar Law (Leader). */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, hand, none, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb, payDon } from './helpers-st1011g1.ts';
import { buff } from './helpers-op11g1.ts';

const ID = 'P-086';
const AB = 'activate';
const JEAN = 'OP01-045'; // {Heart Pirates} Green, cost 4, 6000
const LAW = 'OP04-087'; // {Heart Pirates}, cost 5
const BEPO = 'ST02-012'; // {Heart Pirates}{Minks}, cost 1
const NAMI2 = 'EB02-017'; // 2000 power, cost 1
const ids = (g: ReturnType<typeof mk>, p: 'p1' | 'p2', z: Parameters<typeof g.zone>[1]) =>
  g.zone(p, z).map((c) => c.card);
const start = (p1: Parameters<typeof mk>[0] = {}, p2: Parameters<typeof mk>[1] = {}) =>
  mk({ leader: ID, hand: [JEAN], characters: [V.c3], ...p1 }, p2);

describe('P-086 Trafalgar Law', () => {
  it('[Activate: Main] DON!! -3 and 1 of your Characters with 3000 power or more to the deck bottom: plays a {Heart Pirates} Character with cost 4 or less from hand', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    payDon(g);
    // One legal Character: the cost is paid at once.
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
    const deck = ids(g, 'p1', 'deck');
    expect(deck[deck.length - 1]).toBe(V.c3);
    pick(g, [g.find('p1', 'hand', JEAN)]);
    expect(ids(g, 'p1', 'characters')).toEqual([JEAN]);
    expect(hand(g, 'p1')).toEqual([]);
    expectDecision(g, 'main', 'p1');
  });

  it('the placed Character must be your own with 3000 power or more (current power counts)', () => {
    const g = start({ characters: [V.c3, V.c4, NAMI2] }, { characters: [V.c5] });
    activate(g, g.leader('p1'), AB);
    payDon(g);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', NAMI2))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    const h = start({ characters: [NAMI2] });
    buff(h, h.find('p1', 'characters', NAMI2), 1000, 'p1');
    expect(offeredAb(h, h.leader('p1'), AB)).toBe(true);
  });

  it('only a {Heart Pirates} Character with cost 4 or less can be played; "up to 1" may play none', () => {
    const g = start({ hand: [JEAN, LAW, BEPO, V.c1] });
    activate(g, g.leader('p1'), AB);
    payDon(g);
    expect(canPick(g, g.find('p1', 'hand', JEAN))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', BEPO))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', LAW))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    none(g);
    // The cost was paid anyway.
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('cannot be activated with no Character of 3000 power or more, or with fewer than 3 DON!!', () => {
    const a = start({ characters: [NAMI2] });
    expect(offeredAb(a, a.leader('p1'), AB)).toBe(false);
    const b = start({ costArea: { active: 2, rested: 0 } });
    expect(offeredAb(b, b.leader('p1'), AB)).toBe(false);
  });

  it('[Once Per Turn]', () => {
    const g = start({ characters: [V.c3, V.c4], hand: [JEAN, BEPO] });
    activate(g, g.leader('p1'), AB);
    payDon(g);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    pick(g, [g.find('p1', 'hand', JEAN)]);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c4, JEAN]);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });
});
