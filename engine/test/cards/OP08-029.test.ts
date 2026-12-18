/** OP08-029 Pekoms. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { koBy } from './helpers-w3s.ts';
import { mk, M1, M3, RED, rested } from './helpers-op08g2.ts';

const ID = 'OP08-029';
const M6 = 'OP12-032'; // {Minks}, cost 6
const board = (pekoms: object | string = ID) =>
  mk(RED, { characters: [pekoms as string, M1, M3, M6, V.c1] });
const left = (g: ReturnType<typeof board>, c: string) =>
  g.zone('p1', 'characters').some((x) => x.card === c);

describe('OP08-029 Pekoms', () => {
  it("while active, your {Minks} Characters with cost 3 or less cannot be K.O.'d by effects (the opponent's)", () => {
    const g = board();
    koBy(g, 'p1', M1, 'p2');
    koBy(g, 'p1', M3, 'p2');
    expect(left(g, M1)).toBe(true);
    expect(left(g, M3)).toBe(true);
  });

  it("effects of either player are stopped (the text says \"by effects\")", () => {
    const g = board();
    koBy(g, 'p1', M3, 'p1');
    expect(left(g, M3)).toBe(true);
  });

  it('not Pekoms himself, not a cost-6 {Minks}, not another type', () => {
    const g = board();
    koBy(g, 'p1', ID, 'p2');
    koBy(g, 'p1', M6, 'p2');
    koBy(g, 'p1', V.c1, 'p2');
    expect(left(g, ID)).toBe(false);
    expect(left(g, M6)).toBe(false);
    expect(left(g, V.c1)).toBe(false);
  });

  it('while Pekoms is rested the protection is off', () => {
    const g = board(rested(ID));
    koBy(g, 'p1', M3, 'p2');
    expect(left(g, M3)).toBe(false);
  });

  it('a second [Pekoms] is not protected by the first (other than [Pekoms]), but the first protects the rest', () => {
    const g = mk(RED, { characters: [ID, ID, M3] });
    koBy(g, 'p1', ID, 'p2', 0);
    expect(g.zone('p1', 'characters').filter((c) => c.card === ID)).toHaveLength(1);
  });
});
