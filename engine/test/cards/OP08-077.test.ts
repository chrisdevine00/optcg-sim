/** OP08-077 Conquest of the Sea. */
import { describe, expect, it } from 'vitest';
import { canPick, ids, L, mk } from './helpers-op08g1.ts';
import { accept, don, expectDecision, none, payDon, pick, V } from './helpers.ts';

const ID = 'OP08-077';
const start = (leader: string) =>
  mk({ leader, hand: [ID] }, { characters: [V.c4, V.c6, V.c7] });
const cast = (g: ReturnType<typeof start>) => {
  g.act({ type: 'playCard', card: g.find('p1', 'hand', ID) });
  accept(g);
  payDon(g);
};

describe('OP08-077 Conquest of the Sea', () => {
  it('[Main] DON!! -2: with an {Animal Kingdom Pirates} Leader, K.O.s up to 2 Characters with cost 6 or less', () => {
    const g = start(L.akp);
    cast(g);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4), g.find('p2', 'characters', V.c6)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7]);
    expect(don(g, 'p1').deck).toBe(2);
  });

  it('works with a {Big Mom Pirates} Leader', () => {
    const g = start(L.bigMom);
    cast(g);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c4, V.c7]);
  });

  it('"up to 2": may K.O. only 1, or none', () => {
    const g = start(L.akp);
    cast(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('must not K.O. with another Leader (the DON!! -2 is still paid)', () => {
    const g = start('ST01-001');
    cast(g);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(2);
  });

  it('declining the DON!! -2 does nothing', () => {
    const g = start(L.akp);
    g.act({ type: 'playCard', card: g.find('p1', 'hand', ID) });
    g.act({ type: 'optional', accept: false });
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(0);
  });
});
