/** ST03-009 Donquixote Doflamingo. */
import { describe, expect, it } from 'vitest';
import { canPick, hand, mk, none, pick, play, V } from './helpers-st0109g2.ts';

const ID = 'ST03-009';
const start = () =>
  mk({ hand: [ID], characters: [V.c3, V.c7] }, { characters: [V.c6, V.c7, 'OP02-060'] });

describe('ST03-009 Donquixote Doflamingo', () => {
  it("[On Play]: returns up to 1 Character with a cost of 7 or less to the owner's hand", () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(hand(g, 'p2')).toEqual([V.c7]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('Q46: may return your own Character, or Doflamingo himself', () => {
    const g = start();
    const me = play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    expect(canPick(g, me)).toBe(true);
    pick(g, [me]);
    expect(hand(g, 'p1')).toEqual([ID]);
  });

  it('boundary: cost 7 is a candidate, a Leader is not', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c7))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });

  it('"up to 1": may return nothing', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
});
