/** OP05-019 Fire Fist. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, V } from './helpers.ts';
import { canPick, mk, shrink } from './helpers-a09g1.ts';
import { damageWith } from './triggers.ts';

const ID = 'OP05-019';
const start = (life: number, opp: string[]) =>
  mk({ hand: [ID], life: Array.from({ length: life }, () => V.c1) }, { characters: opp });
const left = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('OP05-019 Fire Fist', () => {
  it('[Main]: -4000 power to an opposing Character; with 2 or less Life, K.O.s a Character with 0 power or less (the same one)', () => {
    const g = start(2, [V.c2, V.c5]);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c2)]); // 4000 -> 0
    expect(g.power(g.find('p2', 'characters', V.c2))).toBe(0);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(left(g)).toEqual([V.c5]);
  });

  it('Q11: the K.O. may take a different Character than the one lowered', () => {
    const g = start(2, [V.c1, V.c3]);
    shrink(g, g.find('p2', 'characters', V.c1), 3000); // already 0
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]); // 5000 -> 1000
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(left(g)).toEqual([V.c3]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(1000);
  });

  it('boundary: with 3 Life only the -4000 applies, nothing is K.O.d', () => {
    const g = start(3, [V.c2]);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.power(g.find('p2', 'characters', V.c2))).toBe(0);
    expect(left(g)).toEqual([V.c2]);
  });

  it('"up to 1": with no target lowered, a Character already at 0 power is still K.O.d (with 2 or less Life)', () => {
    const g = start(1, [V.c1]);
    shrink(g, g.find('p2', 'characters', V.c1), 3000);
    play(g, ID);
    none(g);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(left(g)).toEqual([]);
  });

  it('[Trigger]: activates its [Main] effect', () => {
    const g = damageWith(ID, {});
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c7)]); // 9000 -> 5000
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(5000);
  });
});
