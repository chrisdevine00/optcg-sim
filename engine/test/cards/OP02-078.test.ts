/** OP02-078 Daifugo. */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, decline, don, none, payDon, pick, play, V } from './helpers.ts';
import { canPick, dn, mk } from './helpers-op06g3.ts';

const ID = 'OP02-078';
// SMILE vanillas: V.c2 (cost 2), V.c3 (cost 3), V.c5 (cost 5).
const start = (hand: string[]) => mk({ hand: [ID, ...hand], costArea: dn(10) });
const chars = (g: ReturnType<typeof start>) => g.zone('p1', 'characters').map((c) => c.card);

describe('OP02-078 Daifugo', () => {
  it('[On Play] DON!! -2: plays a {SMILE} Character with a cost of 3 or less from the hand', () => {
    const g = start([V.c3, V.c2, V.c5, BLUE]);
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(2);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c5))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', BLUE))).toBe(false);
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(chars(g)).toEqual([ID, V.c3]);
    // Played free: only Daifugo's own cost (3) was paid.
    expect(don(g, 'p1')).toMatchObject({ rested: 3 });
  });

  it('another [Daifugo] is not a candidate', () => {
    const g = start([ID, V.c3]);
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'hand', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(true);
  });

  it('"up to 1": may play nothing (the DON!! is still returned)', () => {
    const g = start([V.c3]);
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(chars(g)).toEqual([ID]);
    expect(don(g, 'p1').deck).toBe(2);
  });

  it('declining the DON!! -2 plays nothing', () => {
    const g = start([V.c3]);
    play(g, ID);
    decline(g);
    expect(chars(g)).toEqual([ID]);
    expect(don(g, 'p1').deck).toBe(0);
  });

  it('with nothing playable the cost is paid and nothing happens', () => {
    const g = start([V.c5]);
    play(g, ID);
    accept(g);
    payDon(g);
    if (g.legal().some((a) => a.type === 'done')) none(g);
    expect(chars(g)).toEqual([ID]);
    expect(don(g, 'p1').deck).toBe(2);
  });
});
