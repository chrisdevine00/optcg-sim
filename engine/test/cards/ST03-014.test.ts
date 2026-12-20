/** ST03-014 Marshall.D.Teach. */
import { describe, expect, it } from 'vitest';
import { canPick, hand, mk, none, pick, play, V } from './helpers-st0109g2.ts';

const ID = 'ST03-014';
const start = () => mk({ hand: [ID], characters: [V.c2] }, { characters: [V.c3, V.c4] });

describe('ST03-014 Marshall.D.Teach', () => {
  it("[On Play]: returns up to 1 Character with a cost of 3 or less to the owner's hand", () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(hand(g, 'p2')).toEqual([V.c3]);
  });

  it('Q49: may return your own Character (Teach himself has cost 4, so not himself)', () => {
    const g = start();
    const me = play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(true);
    expect(canPick(g, me)).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('boundary: cost 3 is a candidate, cost 4 is not', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
  });

  it('"up to 1": may return nothing', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
