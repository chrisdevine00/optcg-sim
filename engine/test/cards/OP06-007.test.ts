/** OP06-007 Shanks. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { boost, canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP06-007';

describe('OP06-007 Shanks', () => {
  it('[On Play]: K.O. up to 1 opponent Character with 10000 power or less', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c7, V.c1] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c7]);
  });

  it('boundary: exactly 10000 is allowed, 11000 is not (current power)', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c7, V.c6] });
    boost(g, g.find('p2', 'characters', V.c7), 1000, 3);
    boost(g, g.find('p2', 'characters', V.c6), 2000, 3);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    const h = mk({ hand: [ID] }, { characters: [V.c7] });
    boost(h, h.find('p2', 'characters', V.c7), 2000, 3);
    play(h, ID);
    expect(canPick(h, h.find('p2', 'characters', V.c7))).toBe(false);
  });

  it('"up to 1": may decline', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c7] });
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('only opponent Characters are targets (not their Leader, not yours)', () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c1] });
    play(g, ID);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('kills at most 1 of two eligible Characters', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c7, V.c6] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});
