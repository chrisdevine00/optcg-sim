/** OP02-044 Wanda. */
import { describe, expect, it } from 'vitest';
import { none, play, V } from './helpers.ts';
import { canPick, choose, kind, M1, M3, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-044';
const MK6 = 'OP12-032'; // {Minks}, cost 6

describe('OP02-044 Wanda', () => {
  it('[On Play]: plays a {Minks} Character other than [Wanda] with a cost of 3 or less from the hand', () => {
    const g = mk(RED, { hand: [ID, ID, M1, M3, MK6, V.c1] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', M1))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', M3))).toBe(true); // cost 3 is allowed
    expect(canPick(g, g.find('p1', 'hand', MK6))).toBe(false); // cost 6
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false); // not {Minks}
    expect(canPick(g, g.find('p1', 'hand', ID))).toBe(false); // another [Wanda]
    choose(g, g.find('p1', 'hand', M3));
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([ID, M3].sort());
  });

  it('"up to 1": may play nothing', () => {
    const g = mk(RED, { hand: [ID, M1] });
    play(g, ID);
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('with no matching card nothing can be chosen', () => {
    const g = mk(RED, { hand: [ID, ID, MK6] });
    play(g, ID);
    if (kind(g) === 'choose') {
      expect(canPick(g, g.find('p1', 'hand', ID))).toBe(false);
      none(g);
    }
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });
});
