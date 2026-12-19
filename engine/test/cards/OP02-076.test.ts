/** OP02-076 Shiryu. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, none, payDon, pick, play, V } from './helpers.ts';
import { canPick, dn, mk } from './helpers-op06g3.ts';

const ID = 'OP02-076';
const start = () => mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c1, V.c2] });
const oppChars = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('OP02-076 Shiryu', () => {
  it('[On Play] DON!! -1: K.O.s up to 1 opposing Character with a cost of 1 or less', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(1);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(oppChars(g)).toEqual([V.c2]);
  });

  it('"up to 1": may K.O. nothing (the DON!! is still returned)', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(oppChars(g)).toEqual([V.c1, V.c2]);
    expect(don(g, 'p1').deck).toBe(1);
  });

  it('declining the DON!! -1 returns nothing and K.O.s nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(oppChars(g)).toEqual([V.c1, V.c2]);
    expect(don(g, 'p1').deck).toBe(0);
  });

  it('the opposing Leader is not a target', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });

  it('with no DON!! on the field the cost cannot be paid (play it with its cost free)', () => {
    const g = mk({ hand: [ID], costArea: dn(4) }, { characters: [V.c1] });
    play(g, ID);
    // The Character costs 4: all DON!! are rested, but rested DON!! can still be returned.
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(7);
  });
});
