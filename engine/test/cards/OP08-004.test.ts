/** OP08-004 Kuromarimo. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, V } from './helpers.ts';
import { canPick, ids, mk } from './helpers-op08g1.ts';

const ID = 'OP08-004';
const CHESS = 'OP08-005';

describe('OP08-004 Kuromarimo', () => {
  it('[On Play]: with [Chess], K.O.s up to 1 opposing Character with 3000 power or less', () => {
    const g = mk({ hand: [ID], characters: [CHESS] }, { characters: [V.c1, V.c3] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c3]);
  });

  it('boundary: 3000 is eligible, 4000 is not', () => {
    const g = mk({ hand: [ID], characters: [CHESS] }, { characters: [V.c1, V.c2] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
  });

  it('must not K.O. without [Chess] on your field', () => {
    const g = mk({ hand: [ID, CHESS], characters: [V.c3] }, { characters: [V.c1] });
    play(g, ID);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c1]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = mk({ hand: [ID], characters: [CHESS] }, { characters: [V.c1, V.c1] });
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
