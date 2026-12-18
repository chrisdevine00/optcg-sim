/** OP08-005 Chess. */
import { describe, expect, it } from 'vitest';
import { hand, none, pick, play, V } from './helpers.ts';
import { ids, mk } from './helpers-op08g1.ts';

const ID = 'OP08-005';
const KURO = 'OP08-004'; // its own [On Play] needs a target with 3000 power or less: none here
const opp = { characters: [V.c4, V.c6] }; // 6000, 8000

describe('OP08-005 Chess', () => {
  it('[On Play]: -2000 power on an opposing Character, then with no [Kuromarimo] plays one from your hand', () => {
    const g = mk({ hand: [ID, KURO] }, opp);
    play(g, ID);
    const t = g.find('p2', 'characters', V.c4);
    pick(g, [t]);
    expect(g.power(t)).toBe(4000);
    pick(g, [g.find('p1', 'hand', KURO)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID, KURO]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('reading R16: with a [Kuromarimo] on your field nothing is played', () => {
    const g = mk({ hand: [ID, KURO], characters: [KURO] }, opp);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(hand(g, 'p1')).toEqual([KURO]);
    expect(ids(g, 'p1', 'characters')).toEqual([KURO, ID]);
  });

  it('"up to 1": the play may be declined, and the -2000 may be skipped while the play still follows', () => {
    const g = mk({ hand: [ID, KURO] }, opp);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    none(g);
    expect(hand(g, 'p1')).toEqual([KURO]);
    const h = mk({ hand: [ID, KURO] }, opp);
    play(h, ID);
    none(h);
    pick(h, [h.find('p1', 'hand', KURO)]);
    expect(h.power(h.find('p2', 'characters', V.c4))).toBe(6000);
    expect(ids(h, 'p1', 'characters')).toEqual([ID, KURO]);
  });

  it('only [Kuromarimo] can be played: another card in hand is not a candidate', () => {
    const g = mk({ hand: [ID, V.c1] }, opp);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });
});
