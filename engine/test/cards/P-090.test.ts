/** P-090 Charlotte Smoothie. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, none, payDon, pick, V } from './helpers.ts';
import { BM, canPick, koBy, mk } from './helpers-prestg2.ts';

const ID = 'P-090';
/** p1's Smoothie is K.O.'d on p2's turn; p2 has `p2don` DON!! on the field. */
const start = (p2don: number, own = false) =>
  mk(
    { characters: [ID], hand: [BM.c2, BM.c4, BM.c5, V.c1], costArea: { active: 3, rested: 0 } },
    { costArea: { active: p2don, rested: 0 } },
    own ? {} : { turn: 4, activePlayer: 'p2' },
  );
const ko = (g: ReturnType<typeof start>) => {
  koBy(g, 'p1', ID, 'p2');
  accept(g);
  payDon(g);
};

describe('P-090 Charlotte Smoothie', () => {
  it("[Opponent's Turn] [On K.O.] DON!! −1: plays a {Big Mom Pirates} Character from hand with a cost at most the opponent's DON!! count", () => {
    const g = start(4);
    ko(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
    expect(canPick(g, g.find('p1', 'hand', BM.c4))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', BM.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', BM.c5))).toBe(false); // cost 5 > 4
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false); // not {Big Mom Pirates}
    pick(g, [g.find('p1', 'hand', BM.c4)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([BM.c4]);
  });

  it("the DON!! count is the opponent's whole field: DON!! given to their cards counts", () => {
    const g = mk(
      { characters: [ID], hand: [BM.c5], costArea: { active: 3, rested: 0 } },
      { leader: { card: 'ST03-001', don: 3 }, costArea: { active: 2, rested: 0 } },
      { turn: 4, activePlayer: 'p2' },
    );
    ko(g);
    expect(canPick(g, g.find('p1', 'hand', BM.c5))).toBe(true); // 2 + 3 = 5
  });

  it('"up to 1": may play nothing', () => {
    const g = start(4);
    ko(g);
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('with no opposing DON!! no Character qualifies', () => {
    const g = start(0);
    ko(g);
    expect(canPick(g, g.find('p1', 'hand', BM.c2))).toBe(false);
  });

  it('the "You may" cost can be declined: nothing is returned or played', () => {
    const g = start(4);
    koBy(g, 'p1', ID, 'p2');
    decline(g);
    expect(don(g, 'p1').deck).toBe(7);
    expect(dec(g)?.kind).toBe('main');
  });

  it("only on the opponent's turn: a K.O. on your own turn does nothing", () => {
    const g = start(4, true);
    koBy(g, 'p1', ID, 'p2');
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
