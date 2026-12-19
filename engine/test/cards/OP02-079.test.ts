/** OP02-079 Douglas Bullet. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, none, payDon, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-op06g3.ts';

const ID = 'OP02-079';
const start = () => mk({ hand: [ID] }, { characters: [V.c4, V.c5] });
const rested = (g: ReturnType<typeof start>, c: string) =>
  g.card(g.find('p2', 'characters', c)).rested;

describe('OP02-079 Douglas Bullet', () => {
  it('[On Play] DON!! -1: rests up to 1 opposing Character with a cost of 4 or less', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(1);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(rested(g, V.c4)).toBe(true);
    expect(rested(g, V.c5)).toBe(false);
  });

  it('"up to 1": may rest nothing', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(rested(g, V.c4)).toBe(false);
  });

  it('declining the DON!! -1 rests nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(rested(g, V.c4)).toBe(false);
    expect(don(g, 'p1').deck).toBe(0);
  });

  it('only Characters, not the Leader, are candidates', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });
});
