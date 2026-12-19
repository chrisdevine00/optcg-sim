/** OP06-003 Emporio.Ivankov. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, cardsOf, finishOrder, mk } from './helpers-a09g1.ts';

const ID = 'OP06-003';
const RA5 = 'OP05-012'; // {Revolutionary Army}, 5000
const RA4 = 'EB05-041'; // {Revolutionary Army}, 4000
const RA6 = 'OP13-088'; // {Revolutionary Army}, 6000
const deck = [RA6, RA5, V.c1, RA4, V.c2];

describe('OP06-003 Emporio.Ivankov', () => {
  it('[On Play]: look at 3, play up to 1 {Revolutionary Army} Character with 5000 power or less; the rest go to the bottom', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', RA5))).toBe(true);
    pick(g, [g.find('p1', 'deck', RA5)]);
    finishOrder(g);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([ID, RA5].sort());
    expect(hand(g, 'p1')).toEqual([]);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after[0]).toBe(RA4);
    expect([...after.slice(-2)].sort()).toEqual([RA6, V.c1].sort());
  });

  it('a {Revolutionary Army} Character with more than 5000 power and a non-{Revolutionary Army} card are not offered', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', RA6))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
  });

  it('"up to 1": may play nothing, all 3 go to the bottom', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(RA4);
  });

  it('only the top 3 are looked at', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, RA5] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', RA5))).toBe(false);
    none(g);
    finishOrder(g);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(RA5);
  });

  it('plays at most 1 although two qualify', () => {
    const g = mk({ hand: [ID], deck: [RA5, RA4, V.c1, V.c2] });
    play(g, ID);
    pick(g, [g.find('p1', 'deck', RA5), g.find('p1', 'deck', RA4)].slice(0, 1));
    finishOrder(g);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
  });
});
