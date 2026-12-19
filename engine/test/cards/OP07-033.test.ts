/** OP07-033 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { koBy, V, mkx, oppTurn } from './helpers-op07g2.ts';
import { koByBattle } from './helpers-op16g4.ts';

const ID = 'OP07-033';
const board = (chars: string[]) => mkx({ characters: chars }, {}, oppTurn);
const alive = (g: ReturnType<typeof board>, card: string) =>
  g.zone('p1', 'characters').some((c) => c.card === card);

describe('OP07-033 Monkey.D.Luffy', () => {
  it("with 3 or more Characters, your cost 3 or less Characters cannot be K.O.'d by your opponent's effects", () => {
    const g = board([ID, V.c1, V.c3]);
    koBy(g, 'p1', V.c1, 'p2');
    koBy(g, 'p1', V.c3, 'p2');
    expect(alive(g, V.c1)).toBe(true);
    expect(alive(g, V.c3)).toBe(true); // cost 3 is the boundary
  });

  it('a Character with a cost of 4 or more is not protected', () => {
    const g = board([ID, V.c1, V.c4]);
    koBy(g, 'p1', V.c4, 'p2');
    expect(alive(g, V.c4)).toBe(false);
  });

  it('another [Monkey.D.Luffy] and this Luffy himself are not protected', () => {
    const g = board([ID, V.c1, 'OP06-013']); // a cost-2 [Monkey.D.Luffy]
    koBy(g, 'p1', 'OP06-013', 'p2');
    expect(alive(g, 'OP06-013')).toBe(false);
    const h = board([ID, V.c1, V.c2]);
    koBy(h, 'p1', ID, 'p2');
    expect(alive(h, ID)).toBe(false);
  });

  it('with fewer than 3 Characters nothing is protected', () => {
    const g = board([ID, V.c1]);
    koBy(g, 'p1', V.c1, 'p2');
    expect(alive(g, V.c1)).toBe(false);
  });

  it('your own effects and battle K.O.s are not stopped', () => {
    const g = board([ID, V.c1, V.c2]);
    koBy(g, 'p1', V.c1, 'p1');
    expect(alive(g, V.c1)).toBe(false);
    const b = koByBattle({ leader: 'ST01-001', characters: [ID, V.c2] }, V.c1);
    expect(b.zone('p1', 'characters').some((c) => c.card === V.c1)).toBe(false);
  });
});
